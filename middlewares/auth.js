const jwt = require("jsonwebtoken");
require("dotenv").config();
const User = require("../models/User");



//AUTH

exports.auth = async (req, res, next) => {
    try {
        const token = req.cookies.token
            || req.body.token
            || req.header("Authorization").replace("Bearer", "");
        if (!token) {
            return res.status(401).json({
                success: false,
                msg: "Token is missing"
            });
        }

        //varify  the token :varificatin is done on secret key
        try {
            const decoded = await jwt.verify(token, process.env.SECRET_KEY);
            console.log(decode);
            req.user = decoded;
        } catch (error) {
            //varificatin issue
            return res.status(401).json({
                success: false,

                message: "token is invalid"
            });
        } next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "token is invalid while validating"
        });

    }

}

//IS-STUDENT
exports.isStudent = async (req, res, next) => {
    try {
        if (req.user.accountType !== "Student") {
            return res.status(401).json({
                success: false,
                message: "You are not a student"

            });
        } next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "user role cannot be varified,please try again"
        })
    }

}

//IS-ADMIN
exports.isAdmin = async (req, res, next) => {
    try {
        if (req.user.accountType !== "Admin") {
            return res.status(401).json({
                success: false,
                message: "You are not admin"

            });
        } next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "user role cannot be varified,please try again"
        })
    }

}

//IS-INSTRUCTOR
exports.isInstructor = async (req, res, next) => {
    try {
        if (req.user.accountType !== "Instructor") {
            return res.status(401).json({
                success: false,
                message: "You are not a instructor"

            });
        } next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "user role cannot be varified,please try again"
        })
    }

}