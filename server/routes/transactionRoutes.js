const express = require("express");
const multer = require("multer");
const router = express.Router();

// Configure Multer for file uploads
const upload = multer({ dest: "uploads/transactions" });

const { testTransactionResponse,
    addTransaction,
    uploadBulkTransactions,
    getAllTransactions,
    getTransactionById,
    updateTransaction,
    deleteTransaction
} = require("../controllers/transactionController");

router.route("/transactions")
    .get(getAllTransactions)
    .post(addTransaction)
router.post("/transactions/upload", upload.single("file"), uploadBulkTransactions);
router.route("/transactions/:id")
    .get(getTransactionById)
    .put(updateTransaction)
    .delete(deleteTransaction);
router.route("/test-transaction")
    .get(testTransactionResponse)
module.exports = router;