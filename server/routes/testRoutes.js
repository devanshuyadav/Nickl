const express = require("express");
const router = express.Router();

const { testResponse } = require("../controllers/testController");

router.route("/test").get(testResponse);

module.exports = router;