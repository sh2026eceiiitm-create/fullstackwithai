const express = require('express');
const { askGroq, askGroqVision } = require('../helpers/groq');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Address = require('../models/address');
const paypal = require('../helpers/paypal');
const router = express.Router();

// 1. Product Q&A
router.post('/qa', async (req, res) => {
  const { productId, question } = req.body;
  const product = await Product.findById(productId);
  const reviews = await Review.find({ productId }).limit(5);
  const prompt = `
You are an expert e-commerce assistant. Answer the user's question about the product below as helpfully, creatively, and informatively as possible—even if some information is missing. If the user asks for a summary, discount, quality, or anything else, try to answer in detail using all available info, and add general positive points if needed. If the user asks in Hinglish or Hindi, reply in the same language.

Product Details:
Title: ${product.title}
Description: ${product.description}
Category: ${product.category}
Brand: ${product.brand}
Price: ${product.price}
Sale Price: ${product.salePrice}
Stock: ${product.totalStock}
Average Rating: ${product.averageRating}
Total Reviews: ${product.totalReviews}
Recent Reviews: ${reviews.map(r => r.comment).join('\n')}

User's Question: ${question}

Answer (be creative, detailed, and match the user's language):
`;
  const answer = await askGroq(prompt);
  res.json({ answer });
});

// 2. Product Summary
router.get('/summary/:productId', async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  const reviews = await Review.find({ productId }).limit(5);
  const prompt = `
You are an expert e-commerce assistant. Write a friendly, engaging, and helpful summary for the following product, even if the information is limited. If details are missing, highlight general strengths (like quality, reliability, or versatility) and encourage the user to consider the product. Make the summary at least 2-3 sentences.

Product details:
Title: ${product.title}
Description: ${product.description}
Category: ${product.category}
Brand: ${product.brand}
Price: ${product.price}
Sale Price: ${product.salePrice}
Stock: ${product.totalStock}
Average Rating: ${product.averageRating}
Total Reviews: ${product.totalReviews}
Recent Reviews: ${reviews.map(r => r.comment).join('\n')}
`;
  let summary = await askGroq(prompt);
  summary = summary.trim();
  if (summary.length < 40 || summary.toLowerCase().includes('very little information')) {
    summary += ' This product is known for its reliability and is a great choice for everyday use.';
  }
  res.json({ summary });
});

// 3. Smart Search
router.post('/search', async (req, res) => {
  const { query } = req.body;
  const prompt = `Convert this user search into product filters for an e-commerce site. 
Available categories: men, women, kids, accessories, footwear. 
Query: "${query}". 

CRITICAL RULES:
1. Respond STRICTLY with raw JSON with valid keys: category, brand, minPrice, maxPrice.
2. DO NOT wrap the JSON in backticks or markdown. Just output the JSON object.
3. If you cannot confidently determine a category or brand from the query, DO NOT include that key. Do not guess randomly.
4. If a query applies to multiple categories, you may return a comma-separated string of those categories (e.g., "men,women,kids").
5. ONLY include minPrice or maxPrice if the user explicitly mentioned numbers or words like "cheap", "expensive", "under 50".`;
  const filters = await askGroq(prompt);
  res.json({ filters });
});

// 4. Product Recommendations
router.post('/recommend', async (req, res) => {
  const { interest, category, brand, priceRange, userId } = req.body;
  
  let query = {};
  if (category) query.category = category;
  if (brand) query.brand = brand;
  if (priceRange && priceRange.min != null && priceRange.max != null) {
    query.price = { $gte: priceRange.min, $lte: priceRange.max };
  }
  
  let searchKeywords = '';
  let pastPurchasesContext = '';

  // If user provided a specific interest, use that primarily
  if (interest) {
    searchKeywords = interest;
  } else if (userId) {
    // If no specific interest, check past order history for personalization
    const pastOrders = await Order.find({ userId }).sort({ orderDate: -1 }).limit(3);
    if (pastOrders && pastOrders.length > 0) {
      const pastItems = pastOrders.flatMap(o => o.cartItems).slice(0, 5); // top 5 recent items
      if (pastItems.length > 0) {
        pastPurchasesContext = pastItems.map(item => item.title).join(', ');
        searchKeywords = pastPurchasesContext; // Search DB based on past items
      }
    }
  }

  // Actually search the database for the user's interest or past history
  if (searchKeywords) {
    // Basic keyword extraction (remove common stop words)
    const keywords = searchKeywords.split(' ').filter(w => w.length > 3).slice(0, 5).join('|');
    if (keywords) {
      query.$or = [
        { title: { $regex: keywords, $options: 'i' } },
        { category: { $regex: keywords, $options: 'i' } },
        { description: { $regex: keywords, $options: 'i' } }
      ];
    }
  }

  // Fetch up to 15 relevant products
  let products = await Product.find(query).limit(15);
  
  // Fallback: If no products match the interest/history, fetch popular products
  if (products.length === 0) {
    products = await Product.find({}).limit(8);
  }

  let prompt = `You are an expert e-commerce assistant.`;
  
  if (interest) {
    prompt += `\nA user is specifically looking for recommendations based on this interest: "${interest}".\n`;
  } else if (pastPurchasesContext) {
    prompt += `\nA user hasn't specified a current interest, but they recently purchased these items: [${pastPurchasesContext}]. Recommend products that complement these past purchases or are in the same category.\n`;
  } else {
    prompt += `\nA user is looking for general product recommendations.\n`;
  }

  prompt += `
CRITICAL RULE: You MUST ONLY recommend products from the provided "Available Products" list below. DO NOT invent or hallucinate products that are not in this list.

Available Products:
${products.length > 0 ? products.map(p => `- [${p.category}] ${p.brand} ${p.title} ($${p.price})`).join('\n') : 'No products available.'}

Return your response STRICTLY as a bulleted list using the "-" character. 
DO NOT include any introductory sentences (e.g. "Here are your recommendations"). 
DO NOT include any concluding sentences.
ONLY return the bullet points. Each bullet should contain the product name and a very brief 1-sentence reason why it fits their interest or past purchases.`;

  const recommendations = await askGroq(prompt);
  res.json({ recommendations });
});

// 5. Multi-Step AI Agent (ReAct / Tool Execution)
router.post('/chat', async (req, res) => {
  const { message, userId, previousProducts } = req.body;
  
  let userContext = "Not logged in.";
  let userAddresses = [];
  let userCart = null;
  if (userId) {
    userAddresses = await Address.find({ userId });
    userCart = await Cart.findOne({ userId }).populate('items.productId');
    
    userContext = `
- Cart Items: ${userCart && userCart.items.length > 0 ? userCart.items.map(i => i.productId?.title).join(', ') : 'Empty'}
- Saved Address Available: ${userAddresses.length > 0 ? 'Yes (' + userAddresses[0].city + ')' : 'No'}`;
  }

  const systemPrompt = `You are an AI Agent for an e-commerce store, not just a chatbot.
Your job is to understand the user's goal, break it into steps, choose the correct tools, and execute actions step-by-step.
You must ALWAYS think in a structured way and respond ONLY in valid JSON.

USER CONTEXT: ${userContext}

## AVAILABLE TOOLS:
1. search_products(query: string, maxPrice?: number) - IMPORTANT: ALWAYS use singular nouns for query (e.g. "shirt", "shoe").
2. add_to_cart(targetIndex: string)  - Use "CHEAPEST_FROM_RESULTS" or "INDEX_0", "INDEX_1", etc.
3. checkout() - Use to redirect the user to the standard checkout page.
4. add_address(address: string, city: string, pincode: string, phone: string, notes?: string) - Use to save the user's address. If the user wants to checkout but hasn't provided address details, use general_chat to ASK for these details before calling this.
5. generate_payment_link() - Use this ONLY after the user has an address saved AND has items in their cart. This generates a direct PayPal link in the chat.
6. track_my_orders() - Use this when the user asks about their order status or if you need to find an order ID for a return.
7. return_order(orderId: string) - Use this ONLY when a user explicitly wants to return a completed order. If you don't know the orderId, use track_my_orders first to find it.
8. general_chat(answer: string) - Use when no actions are needed, just conversational reply.

## RESPONSE FORMAT (STRICT JSON ONLY):

If single-step (or just chatting):
{
  "type": "action",
  "tool": "general_chat",
  "input": { "answer": "I am here to help! Please tell me your address." }
}

If multi-step required:
{
  "type": "plan",
  "steps": [
    {
      "step": 1,
      "tool": "add_address",
      "input": { "address": "123 Main St", "city": "NY", "pincode": "10001", "phone": "1234567890" }
    },
    {
      "step": 2,
      "tool": "generate_payment_link",
      "input": {}
    }
  ]
}

User Message: "${message}"
JSON Response:`;

  let agentPlan = { type: 'action', tool: 'general_chat', input: { answer: "I didn't understand that." } };
  try {
    const aiRaw = await askGroq(systemPrompt);
    const cleanJson = aiRaw.replace(/```json|```/g, '').trim();
    agentPlan = JSON.parse(cleanJson);
  } catch (e) {
    console.error("Multi-step parsing failed:", e);
    const basicAnswer = await askGroq(`User says: "${message}". Reply concisely.`);
    agentPlan.input = { answer: basicAnswer };
  }

  // Response state build karenge
  let finalAnswer = "";
  let productsToReturn = [];
  let actionToReturn = null;
  let paymentUrlToReturn = null;
  let tempContextProducts = []; // Memory for multi-step execution

  // Function to execute a single tool
  const executeTool = async (tool, input) => {
    if (tool === 'general_chat') {
      finalAnswer += input.answer + " ";
    }
    
    else if (tool === 'search_products') {
      let queryObj = {};
      if (input.query) {
        // Convert common plurals to singular for better regex matching
        const cleanQuery = input.query.toLowerCase().replace(/shirts/g, 'shirt').replace(/shoes/g, 'shoe');
        const keywords = cleanQuery.split(' ').join('|');
        queryObj.$or = [
          { title: { $regex: keywords, $options: 'i' } },
          { category: { $regex: keywords, $options: 'i' } }
        ];
      }
      if (input.maxPrice) {
        queryObj.price = { $lte: Number(input.maxPrice) };
      }
      
      const results = await Product.find(queryObj).limit(4);
      tempContextProducts = results;
      productsToReturn = results;
      
      if (results.length > 0) {
        finalAnswer += `I found ${results.length} products matching your criteria. `;
      } else {
        finalAnswer += `I couldn't find any products matching that. `;
      }
    }
    
    else if (tool === 'add_to_cart') {
      if (!userId) {
        finalAnswer += "Please log in to add items to your cart. ";
        return;
      }
      
      let productToAdd = null;
      // Evaluate target: Use current step's context (tempContextProducts) OR previous chat's context (previousProducts)
      const contextPool = tempContextProducts.length > 0 ? tempContextProducts : previousProducts;
      
      if (contextPool && contextPool.length > 0) {
        if (input.targetIndex === 'CHEAPEST_FROM_RESULTS') {
           productToAdd = [...contextPool].sort((a,b) => (a.salePrice || a.price) - (b.salePrice || b.price))[0];
        } else if (typeof input.targetIndex === 'string' && input.targetIndex.startsWith('INDEX_')) {
           const idx = parseInt(input.targetIndex.replace('INDEX_', ''), 10);
           productToAdd = contextPool[idx];
        } else {
           // Fallback if AI passes raw number
           productToAdd = contextPool[Number(input.targetIndex) || 0];
        }
      }

      if (productToAdd) {
        let cart = await Cart.findOne({ userId });
        if (!cart) cart = new Cart({ userId, items: [] });
        
        const existingItemIndex = cart.items.findIndex(item => item.productId.toString() === productToAdd._id.toString());
        const priceToUse = productToAdd.salePrice > 0 ? productToAdd.salePrice : productToAdd.price;
        
        if (existingItemIndex > -1) {
          cart.items[existingItemIndex].quantity += 1;
          cart.items[existingItemIndex].totalPrice = cart.items[existingItemIndex].quantity * priceToUse;
        } else {
          cart.items.push({ productId: productToAdd._id, quantity: 1, totalPrice: priceToUse });
        }
        await cart.save();
        finalAnswer += `I have added **${productToAdd.title}** to your cart. `;
      } else {
         finalAnswer += "I couldn't figure out which product to add. ";
      }
    }
    
    else if (tool === 'checkout') {
      if (!userId) {
        finalAnswer += "Please log in to proceed to checkout. ";
        return;
      }
      actionToReturn = 'checkout';
      finalAnswer += "Click below to proceed to checkout! ";
    }
    
    else if (tool === 'add_address') {
      if (!userId) {
        finalAnswer += "Please log in to save an address. ";
        return;
      }
      const newAddress = new Address({
        userId,
        address: input.address || 'N/A',
        city: input.city || 'N/A',
        pincode: input.pincode || '000000',
        phone: input.phone || '0000000000',
        notes: input.notes || ''
      });
      await newAddress.save();
      
      // Update local context so generate_payment_link knows it was added
      userAddresses.push(newAddress);
      
      finalAnswer += "I've successfully saved your delivery address! ";
    }
    
    else if (tool === 'generate_payment_link') {
      if (!userId) {
        finalAnswer += "Please log in to pay. "; return;
      }
      if (!userCart || userCart.items.length === 0) {
        finalAnswer += "Your cart is empty. Please add items to your cart first! "; return;
      }
      if (userAddresses.length === 0) {
        finalAnswer += "I need your delivery address first. Please provide your Street, City, Pincode, and Phone number. "; return;
      }
      
      try {
        const selectedAddress = userAddresses[userAddresses.length - 1]; // Use most recent
        
        const paypalItems = userCart.items.map(item => ({
          name: item.productId.title,
          price: (item.productId.salePrice > 0 ? item.productId.salePrice : item.productId.price).toFixed(2),
          currency: 'USD',
          quantity: item.quantity,
        }));
        
        const paypalTotal = paypalItems.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
        
        const create_payment_json = {
          intent: 'sale',
          payer: { payment_method: 'paypal' },
          redirect_urls: {
            return_url: `${process.env.CLIENT_BASE_URL}/shop/paypal-return`,
            cancel_url: `${process.env.CLIENT_BASE_URL}/shop/paypal-cancel`,
          },
          transactions: [{
            item_list: { items: paypalItems },
            amount: { currency: 'USD', total: paypalTotal.toFixed(2) },
            description: 'AI Conversational Order',
          }],
        };
        
        const paymentInfo = await new Promise((resolve, reject) => {
          paypal.payment.create(create_payment_json, (err, payment) => {
            if (err) reject(err); else resolve(payment);
          });
        });
        
        const approvalURL = paymentInfo.links.find(link => link.rel === 'approval_url')?.href;
        
        // Save pending order to DB
        const newOrder = new Order({
          userId,
          cartId: userCart._id,
          cartItems: userCart.items.map(i => ({
             productId: i.productId._id,
             title: i.productId.title,
             image: i.productId.image,
             price: i.productId.salePrice > 0 ? i.productId.salePrice : i.productId.price,
             quantity: i.quantity
          })),
          addressInfo: {
            addressId: selectedAddress._id.toString(),
            address: selectedAddress.address,
            city: selectedAddress.city,
            pincode: selectedAddress.pincode,
            phone: selectedAddress.phone,
            notes: selectedAddress.notes
          },
          orderStatus: 'pending',
          paymentMethod: 'paypal',
          paymentStatus: 'pending',
          totalAmount: paypalTotal,
          orderDate: new Date(),
          orderUpdateDate: new Date()
        });
        
        await newOrder.save();
        
        actionToReturn = 'pay_now';
        paymentUrlToReturn = approvalURL;
        finalAnswer += `Your order for $${paypalTotal.toFixed(2)} is ready! Click the button below to complete your payment securely via PayPal. `;
      } catch (err) {
        console.error("PayPal AI Error:", err.response || err);
        finalAnswer += "Sorry, there was an error connecting to the payment gateway. ";
      }
    }
    
    else if (tool === 'track_my_orders') {
      if (!userId) {
        finalAnswer += "Please log in to track your orders. ";
        return;
      }
      const userOrders = await Order.find({ userId }).sort({ orderDate: -1 }).limit(3);
      if (userOrders.length === 0) {
        finalAnswer += "You don't have any orders yet. ";
      } else {
        const latest = userOrders[0];
        finalAnswer += `Your latest order (Total: $${latest.totalAmount}) is currently **${latest.orderStatus}**. `;
        if (userOrders.length > 1) {
          finalAnswer += `You also have ${userOrders.length - 1} other recent orders. `;
        }
      }
    }
    
    else if (tool === 'return_order') {
      if (!userId) {
        finalAnswer += "Please log in to return an order. ";
        return;
      }
      if (!input.orderId) {
        finalAnswer += "I need the Order ID to process the return. ";
        return;
      }
      
      try {
        let order = await Order.findById(input.orderId);
        if (!order || order.userId.toString() !== userId.toString()) {
          finalAnswer += "I couldn't find that order in your account. ";
          return;
        }
        if (order.orderStatus !== 'completed') {
          finalAnswer += "Only completed orders can be returned. Your order is currently " + order.orderStatus + ". ";
          return;
        }

        order.orderStatus = 'returned';
        order.orderUpdateDate = new Date();
        await order.save();

        for (const item of order.cartItems) {
          if (item.productId && item.quantity) {
            await Product.findByIdAndUpdate(item.productId, { $inc: { totalStock: item.quantity } });
          }
        }
        
        finalAnswer += `Your order (${input.orderId}) has been successfully returned! The refund will be processed shortly. `;
      } catch (e) {
        console.error("AI Return Error:", e);
        finalAnswer += "Sorry, I encountered an error while trying to return your order. Please try again from the Order History page. ";
      }
    }
  };

  // Execution Engine (The Loop)
  if (agentPlan.type === 'plan' && Array.isArray(agentPlan.steps)) {
    for (const step of agentPlan.steps) {
      await executeTool(step.tool, step.input || {});
    }
  } else {
    // Single step action
    await executeTool(agentPlan.tool, agentPlan.input || {});
  }

  // Fallback if empty
  if (!finalAnswer) finalAnswer = "I've completed your request!";

  res.json({ 
    answer: finalAnswer.trim(), 
    intent: 'multi_step', 
    products: productsToReturn,
    action: actionToReturn,
    paymentUrl: paymentUrlToReturn
  });
});

// 6. Category-wise Discount Finder
router.get('/discounts', async (req, res) => {
  // Find all products with a sale price lower than price and greater than 0
  const discountedProducts = await Product.aggregate([
    {
      $match: {
        salePrice: { $gt: 0 },
        $expr: { $lt: ["$salePrice", "$price"] }
      }
    }
  ]);
  
  // Group by category
  const categoryMap = {};
  discountedProducts.forEach(p => {
    if (!categoryMap[p.category]) categoryMap[p.category] = [];
    categoryMap[p.category].push(p.title);
  });

  const prompt = `You are an expert e-commerce assistant.
  
CRITICAL RULE: You MUST ONLY mention categories and products from the "Actual Discounted Items" list below. DO NOT invent or hallucinate any categories or products.

Actual Discounted Items:
${Object.keys(categoryMap).length > 0 ? Object.entries(categoryMap).map(([cat, titles]) => `Category: ${cat}, Products: ${titles.slice(0,3).join(', ')}`).join('\n') : 'None'}

If the list is "None" or empty, simply say: "Currently, there are no products on discount. Please check back later!"
If there are items, provide a short, exciting, user-friendly summary mentioning the categories on sale. Format clearly.`;

  const summary = await askGroq(prompt);
  res.json({ summary, categoryMap });
});

// 7. AI Review Summary
router.get('/review-summary/:productId', async (req, res) => {
  const { productId } = req.params;
  // Fetch top 15 reviews for the product
  const reviews = await Review.find({ productId }).sort({ createdAt: -1 }).limit(15);
  const prompt = `Summarize the following product reviews for a customer. Highlight what most users liked and disliked. Be concise and user-friendly.\n\nReviews:\n${reviews.map(r => `- ${r.comment}`).join('\n')}`;
  const summary = await askGroq(prompt);
  res.json({ summary });
});

// 8. Vision AI Search (Image to Keywords)
router.post('/vision-search', async (req, res) => {
  const { imageBase64 } = req.body;
  if (!imageBase64) return res.status(400).json({ error: "Image required" });
  
  const prompt = `You are a fashion and e-commerce expert. Look at this image and identify the main product/clothing. Return EXACTLY 3-4 highly descriptive search keywords (like "red nike sneakers", "blue denim jacket", "floral summer dress") separated by commas. DO NOT say anything else.`;
  
  const keywordsStr = await askGroqVision(prompt, imageBase64);
  
  // Clean up the response
  const keywords = keywordsStr.replace(/[^a-zA-Z0-9,\s]/g, '').trim();
  
  res.json({ keywords });
});

module.exports = router; 