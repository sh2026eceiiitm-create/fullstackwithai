const express = require("express");
const { getConfig, updateConfig } = require("../../controllers/admin/config-controller");

const router = express.Router();

router.get("/:key", getConfig);
router.put("/:key", updateConfig);

module.exports = router;
