const Transaction = require("../models/transaction");

const testTransactionResponse = async (req, res) => {
    try {
        res.json({ message: "working" });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error.' });
    }
};

const addTransaction = async (req, res) => {
    try {
        const { date, ticker, price, transactionType, quantity } = req.body;
        console.log("Add transaction triggered with ", req.body);
        const newTransaction = new Transaction({
            date,
            ticker,
            price,
            transactionType,
            quantity,
        });
        const savedTransaction = await newTransaction.save();
        console.log("saved transaction: ", savedTransaction);
        res.status(201).json(savedTransaction);
    } catch (error) {
        res.status(500).json({ message: "Error adding transaction.", error });
    }
};

module.exports = {
    testTransactionResponse,
    addTransaction
};