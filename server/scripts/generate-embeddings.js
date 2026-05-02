const mongoose = require('mongoose');
const Product = require('../models/Product');
const path = require('path');
const envPath = path.resolve(__dirname, '../.env');
require('dotenv').config({ path: envPath });

// Ensure top-level await support or wrap in async IIFE
(async () => {
  try {
    // 1. Dynamic import of transformers (ES Module)
    const { pipeline } = await import('@xenova/transformers');
    
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.DB_KEY);
    console.log("Connected.");

    // 2. Load the embedding model
    console.log("Loading Xenova embedding model...");
    // Using a lightweight model perfect for dense vector representation (384 dimensions)
    const generateEmbeddings = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    // 3. Find all products missing embeddings
    const products = await Product.find({});
    console.log(`Found ${products.length} total products.`);

    let updatedCount = 0;
    for (const product of products) {
      // Create a rich string summarizing the product for embedding
      const textToEmbed = `${product.title}. ${product.description}. Category: ${product.category}. Brand: ${product.brand}.`;
      
      console.log(`Generating embedding for: ${product.title}`);
      
      // Generate embedding
      const output = await generateEmbeddings(textToEmbed, { pooling: 'mean', normalize: true });
      const embeddingArray = Array.from(output.data);
      
      // Save to database
      product.embedding = embeddingArray;
      await product.save();
      updatedCount++;
    }

    console.log(`Successfully updated ${updatedCount} products with Vector Embeddings!`);
    console.log(`\n================================`);
    console.log(`IMPORTANT NEXT STEP FOR ATLAS:`);
    console.log(`Go to MongoDB Atlas -> Data Explorer -> Search Indexes`);
    console.log(`Create a new Vector Search index for 'products' collection.`);
    console.log(`Index Name: vector_index`);
    console.log(`Dimensions: 384`);
    console.log(`Similarity: cosine`);
    console.log(`================================`);
    
    process.exit(0);
  } catch (error) {
    console.error("Error generating embeddings:", error);
    process.exit(1);
  }
})();
