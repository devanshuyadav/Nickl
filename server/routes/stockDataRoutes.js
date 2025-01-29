const express = require("express");
const multer = require("multer");
const { addOrUpdateHistoricalData, getAllStockData, getStockDataByTicker } = require("../controllers/stockDataController");

const router = express.Router();

// Configure Multer for file uploads
const upload = multer({ dest: "uploads/stockData" });

router.post("/stocks/upload", upload.single("file"), addOrUpdateHistoricalData);
router.get("/stocks", getAllStockData);
router.get("/stocks/:ticker", getStockDataByTicker);

module.exports = router;
