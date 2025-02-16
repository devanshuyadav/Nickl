const fs = require("fs");
const csv = require("csv-parser");
const StockData = require("../models/stockData");

const isValidStockData = (ticker, date, price) => {
    return ticker && date && !isNaN(parseFloat(price));
};

const addOrUpdateHistoricalData = async (req, res) => {
    const { type, data } = req.body;
    const stockDataMap = new Map();
    // console.log(type);
    // console.log(data);

    try {
        if (type === "nse" && data) {
            // console.log("IN nse");

            // Parse data sent as JSON (already transformed on the client side)
            // const parsedData = JSON.parse(data);
            // console.log("parsedData", parsedData);

            data.forEach(({ ticker, date, price }) => {
                if (!isValidStockData(ticker, date, price)) { throw new Error("Invalid data format. Missing required fields."); }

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
            if (!filePath) { return res.status(400).json({ message: "No file uploaded." }); }

            // Process the uploaded CSV file (for custom file)
            await new Promise((resolve, reject) => {
                fs.createReadStream(filePath)
                    .pipe(csv())
                    .on("data", (row) => {
                        const { ticker, date, price } = row;

                        if (!isValidStockData(ticker, date, price)) {
                            reject(new Error("Invalid CSV format. Missing required fields."));
                        }

                        if (!stockDataMap.has(ticker)) {
                            stockDataMap.set(ticker, {});
                        }

                        stockDataMap.get(ticker)[date] = parseFloat(price);
                    })
                    .on("end", resolve)
                    .on("error", reject);
            });
            fs.unlinkSync(filePath);
        }

        for (const [ticker, newHistoricalData] of stockDataMap) {
            try {
                const existingStockData = await StockData.findOne({ ticker });

                // Initialize historicalData as a Map
                let mergedHistoricalData = existingStockData?.historicalData
                    ? new Map(existingStockData.historicalData) // Convert MongooseMap to a standard Map
                    : new Map();

                console.log("Existing Historical Data:", Object.fromEntries(mergedHistoricalData));
                console.log("New Historical Data:", newHistoricalData);

                // Update existing dates in mergedHistoricalData with newHistoricalData
                for (const [date, price] of Object.entries(newHistoricalData)) {
                    mergedHistoricalData.set(date, price); // Use Map's .set() method
                }

                console.log("Merged Historical Data:", Object.fromEntries(mergedHistoricalData));

                // Sort mergedHistoricalData by date
                const sortedEntries = Array.from(mergedHistoricalData).sort((a, b) => {
                    // Convert dates to a sortable format (e.g., "09-Sep-24" to "2024-09-09")
                    const dateA = new Date(`20${a[0].split("-")[2]}-${a[0].split("-")[1]}-${a[0].split("-")[0]}`);
                    const dateB = new Date(`20${b[0].split("-")[2]}-${b[0].split("-")[1]}-${b[0].split("-")[0]}`);
                    return dateB - dateA; // Sort in ascending order
                });

                // Convert sorted entries back to a Map
                mergedHistoricalData = new Map(sortedEntries);

                console.log("Merged and Sorted Historical Data:", Object.fromEntries(mergedHistoricalData));

                // Update the database
                await StockData.findOneAndUpdate(
                    { ticker },
                    { $set: { historicalData: mergedHistoricalData } },
                    { new: true, upsert: true }
                );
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
    const ticker = req.params.ticker.toUpperCase();
    try {
        const stockData = await StockData.findOne({ ticker });

        if (!stockData) return res.status(404).json({ message: "Stock data not found for the provided ticker." });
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

