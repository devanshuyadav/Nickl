const express = require("express");
const router = express.Router();

const { testTransactionResponse, addTransaction } = require("../controllers/transactionController");

router.route("/transaction").get(testTransactionResponse);
router.route("/transaction").post(addTransaction);

module.exports = router;