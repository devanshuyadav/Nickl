const express = require("express");
const app = express();
const cors = require("cors");
// const mongoose = require("mongoose");
// const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");

const testRouter = require("./routes/testRoutes");
// const userRouter = require("./routes/authRoutes");
// const dashboardRouter = require("./routes/userDashboardRoutes");
// const paymentRouter = require("./routes/paymentRoute");
// const adminRouter = require("./routes/adminRoutes");
// const eventRouter = require("./routes/eventRoutes");
// const checkInRouter = require("./routes/checkInRoutes")

// dotenv.config();
// console.log("in index - ", process.env.MONGO_ATLAS_URI);
// // database url
// mongoose
//     .connect(process.env.MONGO_ATLAS_URI, {
//         useNewUrlParser: true,
//         useUnifiedTopology: true,
//     })
//     .then(() => { })
//     .catch((err) => {
//         console.log(err);
//     });

// require("./models/otpAuth");
// require("./models/user");
// require("./models/admin");
// require("./models/event");

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(cookieParser());
app.use(cors());

app.use("/", testRouter);
// app.use("/", paymentRouter);
// app.use("/user", userRouter);
// app.use("/user", dashboardRouter);
// app.use("/", adminRouter);
// app.use("/", eventRouter);

app.get("/", (req, res) => {
    res.send("Beep Boop! Hello from Nickl Server.");
});

app.listen(process.env.PORT || 5000, () => {
    if (process.env.PORT) console.log(`🚀 Server Running on: http://localhost:${process.env.PORT}`);
    else console.log(`🚀 Server Running on: http://localhost:5000`);
});