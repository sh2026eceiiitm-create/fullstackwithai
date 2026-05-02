const express = require('express');
const { getGroqChatCompletion } = require('../../helpers/groq');
const Order = require('../../models/Order');
const Product = require('../../models/Product');

const router = express.Router();

const SYSTEM_PROMPT = `
You are the "Admin Database Copilot", an AI Assistant exclusively for the Store Administrator.
You have "God Mode" access to the database via specific tools.
Your ONLY job is to help the admin manage the store.

AVAILABLE TOOLS:
1. get_sales_report(days: number) -> Returns total orders and revenue for the last X days. If the admin asks for "all time" or "total revenue" without specifying days, pass 3650 for days.
2. update_product_price(category: string, newPrice: number) -> Updates the price of all products in a specific category (e.g., 'men', 'women', 'kids', 'shoes', 'accessories').

INSTRUCTIONS:
1. First, understand the ADMIN COMMAND.
2. Break it down into STEPS.
3. Decide which tool to use.
4. Output your plan in STRICT JSON format.

RESPONSE FORMAT:
If you need to use a tool, return ONLY JSON:
{
  "type": "plan",
  "steps": [
    {
      "step": 1,
      "tool": "tool_name",
      "input": { "arg_name": "arg_value" }
    }
  ]
}

If you have executed the tools and have the results, or if it's a general question, return:
{
  "type": "response",
  "message": "Your helpful response to the admin based on the tool results."
}
`;

router.post('/chat', async (req, res) => {
  try {
    const { message, previousContext = [] } = req.body;

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...previousContext,
      { role: 'user', content: message }
    ];

    let aiFinished = false;
    let loopCount = 0;
    let finalResponse = "";

    while (!aiFinished && loopCount < 3) {
      loopCount++;
      const completion = await getGroqChatCompletion(messages);
      const aiResponseText = completion.choices[0].message.content;

      try {
        const parsed = JSON.parse(aiResponseText);
        
        if (parsed.type === "response") {
          finalResponse = parsed.message;
          aiFinished = true;
        } else if (parsed.type === "plan") {
          // Execute tools
          for (const step of parsed.steps) {
            let toolResult = "";
            if (step.tool === 'get_sales_report') {
              const days = step.input.days || 30;
              const dateLimit = new Date();
              dateLimit.setDate(dateLimit.getDate() - days);
              
              // Only count paid orders
              const orders = await Order.find({ orderDate: { $gte: dateLimit }, paymentStatus: 'paid' });
              const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
              
              const timeFrame = days >= 3650 ? "all time" : `the last ${days} days`;
              toolResult = `Found ${orders.length} successful orders for ${timeFrame}. Total Revenue: $${totalRevenue.toFixed(2)}.`;
            } else if (step.tool === 'update_product_price') {
              const { category, newPrice } = step.input;
              if (category && newPrice) {
                const result = await Product.updateMany(
                  { category: { $regex: new RegExp(category, 'i') } },
                  { $set: { price: newPrice, salePrice: newPrice } }
                );
                toolResult = `Updated ${result.modifiedCount} products in category '${category}' to price $${newPrice}.`;
              } else {
                toolResult = `Error: Missing category or newPrice.`;
              }
            } else {
              toolResult = `Error: Unknown tool ${step.tool}.`;
            }

            messages.push({ role: 'assistant', content: aiResponseText });
            messages.push({ role: 'user', content: `Tool Result for ${step.tool}: ${toolResult}. Now provide the final response to the admin.` });
          }
        }
      } catch (err) {
        finalResponse = aiResponseText; // If it's not JSON, just return it
        aiFinished = true;
      }
    }

    res.status(200).json({
      success: true,
      message: finalResponse
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Admin AI Error' });
  }
});

module.exports = router;
