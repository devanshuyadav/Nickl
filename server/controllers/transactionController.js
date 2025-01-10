const Transaction = require("../models/transaction");

// Test connection Endpoint
const testTransactionResponse = async (req, res) => {
    try {
        res.json({ message: "working" });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error.' });
    }
};

// ADD a new transaction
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

// ADD multiple transactions at once
const bulkInsertTransactions = async (req, res) => {
    try {
        const transactions = req.body; // Expecting an array of transaction objects
        if (!Array.isArray(transactions)) {
            return res.status(400).json({ message: "Input should be an array of transactions." });
        }

        const result = await Transaction.insertMany(transactions, { ordered: true });
        res.status(201).json({
            message: `${result.length} transactions inserted successfully.`,
            transactions: result,
        });
    } catch (error) {
        console.error("Error during bulk insert:", error.message);
        res.status(500).json({ message: "Error inserting transactions in bulk.", error });
    }
};

// GET ALL transactions
const getAllTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find();
        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ message: "Error adding transaction.", error });
    }
}

// GET ONE transaction by Id
const getTransactionById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(id);
        const transaction = await Transaction.findById(id);
        if (!transaction) {
            return res.status(404).json({ message: `Transaction ${id} not found.` })
        }
        res.status(200).json(transaction);
    } catch (error) {
        res.status(500).json({ message: "Error adding transaction.", error });
    }
}

// UPDATE ONE transaction by Id
const updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(id);

        const updatedData = req.body;
        const updatedTransaction = await Transaction.findByIdAndUpdate(id, updatedData, {
            new: true, // Returns the updated document
            runValidators: true, // Validates data before updating
        });
        if (!updatedTransaction) {
            return res.status(404).json({ message: `Transaction ${id} not found.` });
        }
        res.status(200).json(updatedTransaction);
    } catch (error) {
        res.status(500).json({ message: "Error updating transaction.", error });
    }
};

// DELETE ONE transaction by Id
const deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedTransaction = await Transaction.findByIdAndDelete(id);
        if (!deletedTransaction) {
            return res.status(404).json({ message: `Transaction ${id} not found.` });
        }
        res.status(200).json({ message: "Transaction deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: "Error deleting transaction.", error });
    }
};

module.exports = {
    testTransactionResponse,
    addTransaction,
    bulkInsertTransactions,
    getAllTransactions,
    getTransactionById,
    updateTransaction,
    deleteTransaction
};