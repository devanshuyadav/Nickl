const express = require("express");
const multer = require("multer");
const { addOrUpdateHistoricalData } = require("../controllers/stockDataController");

const router = express.Router();

// Configure Multer for file uploads
const upload = multer({ dest: "uploads/" });

router.post("/upload", upload.single("file"), addOrUpdateHistoricalData);

module.exports = router;
