const fs = require("fs");
const csv = require("csv-parser");
const StockData = require("../models/stockData");

const addOrUpdateHistoricalData = async (req, res) => {
    const filePath = req.file?.path;

    if (!filePath) {
        return res.status(400).json({ message: "No file uploaded." });
    }

    try {
        const stockDataMap = new Map();

        // Read and parse the CSV file
        fs.createReadStream(filePath)
            .pipe(csv())
            .on("data", (row) => {
                const { ticker, date, price } = row;

                if (!ticker || !date || !price) {
                    throw new Error("Invalid CSV format. Missing required fields.");
                }

                if (!stockDataMap.has(ticker)) {
                    stockDataMap.set(ticker, {});
                }

                // Convert price to a number and add to the corresponding ticker's historical data
                stockDataMap.get(ticker)[date] = parseFloat(price);
            })
            .on("end", async () => {
                // Update each ticker in the database
                for (const [ticker, historicalData] of stockDataMap) {
                    await StockData.findOneAndUpdate(
                        { ticker },
                        { $set: { historicalData } },
                        { new: true, upsert: true }
                    );
                }

                // Remove the uploaded file after processing
                fs.unlinkSync(filePath);

                res.status(200).json({ message: "Stock data updated successfully." });
            })
            .on("error", (err) => {
                console.error("Error reading the CSV file:", err.message);
                res.status(500).json({ message: "Error processing the CSV file.", error: err.message });
            });
    } catch (error) {
        console.error("Error updating historical data:", error.message);
        res.status(500).json({ message: "Error updating historical data.", error: error.message });
    }
};

const getAllStockData = async (req, res) => {
    try {
        const allStockData = await StockData.find();
        res.status(200).json(allStockData);
    } catch (error) {
        res.status(500).json({ message: "Error getting all of StockData.", error });
    }
}


const getStockDataByTicker = async (req, res) => {
    var { ticker } = req.params;
    ticker = ticker.toUpperCase(); // to ensure case-validation

    try {
        const stockData = await StockData.findOne({ ticker });

        if (!stockData) {
            return res.status(404).json({ message: "Stock data not found for the provided ticker." });
        }

        res.status(200).json(stockData);
    } catch (error) {
        console.error("Error fetching stock data:", error.message);
        res.status(500).json({ message: "Error fetching stock data.", error });
    }
};

module.exports = {
    addOrUpdateHistoricalData,
    getAllStockData,
    getStockDataByTicker
};