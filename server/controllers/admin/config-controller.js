const Config = require("../../models/Config");

const getConfig = async (req, res) => {
  try {
    const { key } = req.params;
    const config = await Config.findOne({ key });
    
    if (!config) {
      return res.status(404).json({ success: false, message: "Config not found" });
    }

    res.status(200).json({ success: true, data: config.value });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const updateConfig = async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    const config = await Config.findOneAndUpdate(
      { key },
      { value },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, data: config.value });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = { getConfig, updateConfig };
