const express = require("express");
const app = express();
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");

const testRouter = require("./routes/testRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const stockDataRoutes = require("./routes/stockDataRoutes");
const contractNoteRoutes = require('./routes/contractNoteRoutes');

dotenv.config();
require("./models/transaction");
require("./models/stockData");
// require("./models/user");
// require("./models/admin");
// require("./models/event");

// ------ MONGODB Connection start ------
// console.log("in index - ", process.env.MONGODBURI);
mongoose
    .connect(process.env.MONGODBURI)
    .then(() => {
        console.log("Pinged deployment, successfully connected to MongoDB!");
    })
    .catch((err) => {
        console.error("Error connecting to MongoDB:", err);
        console.error("MongoDBURI:", process.env.MONGODBURI);

    });

// ------ MONGODB Connection end ------

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(cookieParser());
app.use(cors());

app.use("/", testRouter);
app.use("/", transactionRoutes);
app.use("/", stockDataRoutes);
// app.use('/api/contract-notes', authenticateUser, contractNoteRoutes);
app.use('/api/contract-notes', contractNoteRoutes);
// app.use("/user", userRouter);
// app.use("/user", dashboardRouter);
// app.use("/", adminRouter);
// app.use("/", eventRouter);

app.get("/", (req, res) => {
    res.send("Beep Boop! This is Nickl Server. I'm listening.");
});

app.listen(process.env.PORT || 5000, () => {
    if (process.env.PORT) console.log(`🚀 Server on: http://localhost:${process.env.PORT}`);
    else console.log(`🚀 Server on: http://localhost:5000`);
});