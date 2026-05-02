const mongoose = require('mongoose');
const Product = require('./models/Product');

mongoose.connect('mongodb+srv://9162sh531390:she123@coding.3dqkqvw.mongodb.net/testingn?retryWrites=true&w=majority&appName=coding').then(async () => {
    const input = { query: "shirts", maxPrice: 1000 };
    let queryObj = {};
    if (input.query) {
      const keywords = input.query.split(' ').join('|');
      queryObj.$or = [
        { title: { $regex: keywords, $options: 'i' } },
        { category: { $regex: keywords, $options: 'i' } }
      ];
    }
    if (input.maxPrice) {
      queryObj.price = { $lte: Number(input.maxPrice) };
    }
    const results = await Product.find(queryObj).limit(4);
    console.log("Results for 'shirts':", results.length);
    
    // try singular
    const input2 = { query: "shirt", maxPrice: 1000 };
    let queryObj2 = {};
    if (input2.query) {
      const keywords2 = input2.query.split(' ').join('|');
      queryObj2.$or = [
        { title: { $regex: keywords2, $options: 'i' } },
        { category: { $regex: keywords2, $options: 'i' } }
      ];
    }
    if (input2.maxPrice) {
      queryObj2.price = { $lte: Number(input2.maxPrice) };
    }
    const results2 = await Product.find(queryObj2).limit(4);
    console.log("Results for 'shirt':", results2.length);

    process.exit(0);
});
