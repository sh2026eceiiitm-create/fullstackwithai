const mongoose = require('mongoose');
const Product = require('./models/Product');

mongoose.connect('mongodb+srv://9162sh531390:she123@coding.3dqkqvw.mongodb.net/testingn?retryWrites=true&w=majority&appName=coding').then(async () => {
    const products = await Product.find({}, 'title price category').limit(10);
    console.log(products);
    process.exit(0);
});
