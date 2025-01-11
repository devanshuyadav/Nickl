const StockData = require("../models/stockData");

const addOrUpdateHistoricalData = async (req, res) => {
    const { ticker, historicalData } = req.body;
    console.log("ticker", ticker);
    console.log("historicalData", historicalData);

    try {
        const updatedStock = await StockData.findOneAndUpdate(
            { ticker },
            { $set: { "historicalData": historicalData } },
            { new: true, upsert: true }
        );

        res.status(200).json({ message: "Stock data updated successfully.", data: updatedStock });
    } catch (error) {
        console.error("Error updating historical data:", error.message);
        res.status(500).json({ message: "Error updating historical data.", error });
    }
};

module.exports = {
    addOrUpdateHistoricalData
};