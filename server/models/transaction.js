const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        date: {
            type: Date,
            required: true,
        },
        ticker: {
            type: String,
            required: true,
            trim: true,
        },
        price: {
            type: Number,
            required: true,
        },
        transactionType: {
            type: String,
            enum: ["buy", "sell"],
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
