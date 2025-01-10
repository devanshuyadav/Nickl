const express = require("express");
const router = express.Router();

const { testTransactionResponse,
    addTransaction,
    bulkInsertTransactions,
    getAllTransactions,
    getTransactionById,
    updateTransaction,
    deleteTransaction
} = require("../controllers/transactionController");

router.route("/transaction")
    .get(getAllTransactions)
    .post(addTransaction);
router.route("/transaction/bulk").post(bulkInsertTransactions);
router.route("/transaction/:id")
    .get(getTransactionById)
    .put(updateTransaction)
    .delete(deleteTransaction);
router.route("/test-transaction")
    .get(testTransactionResponse)
module.exports = router;