const RazorPay = require("razorpay");

exports.instanc = new RazorPay({

    key_id: process.env.RAZORPAY_KEY,
    key_secret: process.env.RAZOR_PAY_SECRET,
});