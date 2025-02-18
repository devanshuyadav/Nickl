const fs = require("fs");
const csv = require("csv-parser");
const Transaction = require("../models/transaction");
const dayjs = require("dayjs");
const customParseFormat = require("dayjs/plugin/customParseFormat");
dayjs.extend(customParseFormat);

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
const uploadBulkTransactions = async (req, res) => {
    console.log("uploading bulk in server");

    try {
        const filePath = req.file?.path;
        // console.log(filePath);

        if (!filePath) { return res.status(400).json({ message: "No file uploaded." }); }

        const transactions = [];
        await new Promise((resolve, reject) => {
            fs.createReadStream(filePath)
                .pipe(csv({ separator: ',', skipLinesWithError: true }))
                .on("data", (row) => {
                    // Trim keys to remove hidden spaces
                    const trimmedRow = Object.fromEntries(
                        Object.entries(row).map(([key, value]) => [key.trim(), value])
                    );

                    console.log("Raw Row:", row);
                    console.log("Trimmed Row:", trimmedRow);
                    const price = parseFloat(trimmedRow.price.replace(/,/g, ''));

                    const { date, ticker, transactionType, quantity } = trimmedRow;

                    console.log("Parsed Fields:", { date, ticker, price, transactionType, quantity });

                    if (!date || !ticker || !price || !transactionType || !quantity) {
                        console.error("Missing required field:", { date, ticker, price, transactionType, quantity });
                        reject(new Error("Invalid CSV format. Missing required fields."));
                    }

                    // Convert date
                    // const parsedDate = dayjs(date, "DD-MM-YYYY").toDate();
                    const parsedDate = dayjs(date, "DD-MM-YYYY", true).toDate();

                    if (!parsedDate || isNaN(parsedDate.getTime())) {
                        reject(new Error(`Invalid date format: ${date}`));
                    }

                    transactions.push({
                        date: parsedDate,
                        ticker,
                        price: parseFloat(price),
                        transactionType,
                        quantity: parseInt(quantity, 10),
                    });
                })
                .on("end", () => {
                    console.log("✅ Successfully parsed CSV data. Preparing to insert into DB...");
                    resolve();
                })
                .on("error", reject);
        });

        // Save transactions to DB
        // console.log(transactions);

        const result = await Transaction.insertMany(transactions, { ordered: true });
        console.log(`✅ Successfully inserted ${result.length} transactions into the database.`);

        // Cleanup
        fs.unlinkSync(filePath);

        res.status(201).json({
            message: `${result.length} transactions uploaded successfully.`,
            transactions: result,
        });
    } catch (error) {
        console.error("Error during bulk upload:", error.message);
        res.status(500).json({ message: "Error uploading transactions in bulk.", error });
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
    uploadBulkTransactions,
    getAllTransactions,
    getTransactionById,
    updateTransaction,
    deleteTransaction
};