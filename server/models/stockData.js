const mongoose = require("mongoose");

const historicalStockSchema = new mongoose.Schema({
    ticker: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    historicalData: {
        type: Map,
        of: Number, // The values in the map will be numbers (prices)
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model("StockData", historicalStockSchema);
// module.exports = mongoose.models.StockData || mongoose.model("StockData", historicalStockSchema);
