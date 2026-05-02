const Order = require('../../models/Order');
const Product = require('../../models/Product');
const User = require('../../models/Users');

const getAdminStats = async (req, res) => {
  try {
    // Only fetch orders that have been successfully paid
    const orders = await Order.find({ paymentStatus: 'paid' });
    const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    
    const activeProducts = await Product.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'user' });

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: totalRevenue.toFixed(2),
        activeProducts,
        totalCustomers
      }
    });
  } catch (error) {
    console.error("Error fetching admin stats", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = { getAdminStats };
