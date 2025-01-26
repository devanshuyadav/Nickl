const fs = require("fs");
const csv = require("csv-parser");
const StockData = require("../models/stockData");

const addOrUpdateHistoricalData = async (req, res) => {
    const { type, data } = req.body;
    // console.log(type);
    // console.log(data);

    try {
        const stockDataMap = new Map();


        if (type === "nse" && data) {
            // console.log("IN nse");

            // Parse data sent as JSON (already transformed on the client side)
            // const parsedData = JSON.parse(data);
            // console.log("parsedData", parsedData);


            data.forEach(({ ticker, date, price }) => {
                if (!ticker || !date || !price) {
                    throw new Error("Invalid data format. Missing required fields.");
                }

                if (!stockDataMap.has(ticker)) {
                    // console.log("has ticker")
                    stockDataMap.set(ticker, {});
                }
                // console.log("after ticker check")

                stockDataMap.get(ticker)[date] = parseFloat(price);
                // console.log("updated");
            });
        } else {
            const filePath = req.file?.path;

            if (!filePath) {
                return res.status(400).json({ message: "No file uploaded." });
            }

            // Process the uploaded CSV file (for custom file)
            await new Promise((resolve, reject) => {
                fs.createReadStream(filePath)
                    .pipe(csv())
                    .on("data", (row) => {
                        const { ticker, date, price } = row;

                        if (!ticker || !date || !price) {
                            reject(new Error("Invalid CSV format. Missing required fields."));
                        }

                        if (!stockDataMap.has(ticker)) {
                            stockDataMap.set(ticker, {});
                        }

                        stockDataMap.get(ticker)[date] = parseFloat(price);
                    })
                    .on("end", resolve)
                    .on("error", reject);
            })

            // Clean up the uploaded file after processing
            fs.unlinkSync(filePath);
        }
        // console.log("outside if else");

        // Update each ticker in the database
        for (const [ticker, historicalData] of stockDataMap) {

            // console.log("inside the for loop");
            // console.log("Ticker:", ticker);
            // console.log("Historical Data:", historicalData);

            try {
                const updatedDocument = await StockData.findOneAndUpdate(
                    { ticker },
                    { $set: { historicalData } },
                    { new: true, upsert: true }
                );

                // console.log("Updated Document:", updatedDocument);

                // TEMP: Read after write
                const verification = await StockData.findOne({ ticker });
                // console.log("Verified Data from DB:", verification);

            } catch (error) {
                console.error(`Error updating data for ticker: ${ticker}`, error.message);
            }
        }

        res.status(200).json({ message: "Stock data updated successfully." });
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

