const product = require('../../models/Product');

let generateEmbeddings = null;

const initModel = async () => {
  if (!generateEmbeddings) {
    const { pipeline } = await import('@xenova/transformers');
    generateEmbeddings = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  return generateEmbeddings;
};

const searchProducts = async(req, res) => {
  try {
    const { keyword } = req.params;
    if (!keyword || typeof keyword !== 'string') {
      return res.status(400).json({ message: 'Invalid keyword' });
    }

    // 1. Smart Regex Search
    const words = keyword.split(' ').filter(Boolean);
    const andConditions = words.map(word => {
      if (word.toLowerCase() === 'shoes' || word.toLowerCase() === 'shoe' || word.toLowerCase() === 'shoo') word = 'footwear';
      const regEx = new RegExp(word, 'i');
      return {
        $or: [
          { title: regEx },
          { description: regEx },
          { category: regEx },
          { brand: regEx }
        ]
      };
    });

    const createSearchQuery = andConditions.length > 0 ? { $and: andConditions } : {};
    const regexProducts = await product.find(createSearchQuery).limit(10);
    
    // 2. Vector Search (Semantic/RAG AI)
    let vectorProducts = [];
    try {
      const generator = await initModel();
      const output = await generator(keyword, { pooling: 'mean', normalize: true });
      const queryVector = Array.from(output.data);

      const products = await product.aggregate([
        {
          $vectorSearch: {
            index: "vector_index",
            path: "embedding",
            queryVector: queryVector,
            numCandidates: 50,
            limit: 10
          }
        },
        {
          $project: {
            embedding: 0,
            score: { $meta: "vectorSearchScore" }
          }
        }
      ]);

      // Filter out low confidence vector results (0.55 threshold)
      vectorProducts = products.filter(p => p.score > 0.55);
    } catch (vectorError) {
      console.log("Vector search failed or index not ready:", vectorError.message);
    }

    // 3. Combine Hybrid Results (Regex First, then Semantic)
    const combinedMap = new Map();
    regexProducts.forEach(p => combinedMap.set(p._id.toString(), p));
    vectorProducts.forEach(p => {
      if (!combinedMap.has(p._id.toString())) {
        combinedMap.set(p._id.toString(), p);
      }
    });

    const finalProducts = Array.from(combinedMap.values()).slice(0, 15);
    return res.status(200).json({ success: true, data: finalProducts });


  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'error' });
  }
};

module.exports = { searchProducts };