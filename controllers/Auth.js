const user = require("../models/User");
const OTP = require("../models/OTP");
const Profile = require("../models/profile");
const otpGenerator = require("otp-generator");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const mailSender = require("../utils/mailSender");

// SEND OTP
exports.sendOTP = async (req, res) => {
    try {
        //fetch email from req body

        const { email } = req.body;

        //check  if user already exists
        const checkUserPresent = await User.findOne({ email: email });

        //if user already exist then return response
        if (checkUserPresent) {
            return res.status(400).json({
                success: false,
                message: "User already registered",
            });
        }
        //generate Otp
        var otp = otpGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,

        });
        console.log("otp generated: ", otp)
        //check if otp is unique or not

        let result = await OTP.findOne({ otp: otp });

        //if not unique generate again untill find a uniqe one
        while (result) {
            otp = otpGenerator.generate(6, {
                upperCaseAlphabets: false,
                lowerCaseAlphabets: false,
                specialChars: false,

            });
            result = await OTP.findOne({ otp: otp });
        }


        //create an obj containing emaail from req.body and otp from otpGenerator
        const otpPayload = { email, otp };
        //create an entry in db
        const otpBody = await OTP.create(otpPayload);
        console.log(otpBody);

        //return response successful
        res.status(200).json({
            success: true,
            message: "OTP sent successfully",
            otp,
        }

        )

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }


};





//SIGN-UP

exports.signup = async (req, res) => {
    try {

        //data fetch from request

        const {
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
            accountType,
            contactNumber,
            otp,
        } = req.body;


        //validate
        console.log("firstName", firstName)
        console.log("lastName", lastName)
        console.log("email", email)
        console.log("password", password)
        console.log("confirmPassword", confirmPassword)
        console.log("accountType", accountType)
        console.log("contactNumber", contactNumber)
        console.log("otp", otp)
        if (!firstName || !lastName || !email || !password || !confirmPassword || !accountType || !otp) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the fields",
            });
        }
        //password & confirm password match karo
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Password and Confirm Password do not match",
            });
        }
        //check user already exist or not
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exist",
            });
        }
        //find most recent otp for this we can sort otp based on the time of creation
        const recentOtp = await OTP.findOne({ email }).sort({ createdAt: -1 }).limit(1);
        console.log("recentOtp", recentOtp);
        //validate otp
        if (!recentOtp) {
            return res.status(400).json({
                success: false,
                message: "OTP Expired or not Sent",
            });
        } else if (otp != recentOtp.otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP",
            });

        }
        //create a fake profile

        const profileDetails = await Profile.create({
            gender: null,
            dateOfBirth: null,

            about: null,
            contactNumber: null,
        })
        //hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        //entry create in db
        const user = await User.create({
            firstName,
            lastName,
            email,
            contactNumber,

            password: hashedPassword,
            accountType,
            profile: profileDetails._id,
            //  image: `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(firstName + " " + lastName)}`,
            image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName}%20${lastName}`




        })

        //return res
        return res.status(200).json({
            success: true,
            message: "User created/registered successfully",
            data: user
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "user cannot be registered",
        })
    }



}


//LOGIN
exports.login = async (req, res) => {
    try {

        //get data from req body
        const { email, password } = req.body;

        //validate data
        if (!email || !password) {
            return res.status(403).json({
                success: false,
                message: "Please enter both email and password",
            });
        }
        //user check exist or not

        const user = await User.findOne({ email }).populate("additionalDetails");
        if (!user) {
            return res.status(403).json({
                success: false,
                message: "user is not registered please signup first"

            });
        }
        //generate jwt,after password message
        if (await bcrypt.compare(password, user.password)) {
            const payload = {
                email: user.email,
                id: user._id,
                accountType: user.accountType,
            }
            const token = await jwt.sign(payload, process.env.JWT_SECRET, {
                expiresIn: "2h",
            });
            user.token = token;
            user.password = undefined;

            //create cookie and send response
            const option = {
                expires: new Date(Date.now() + 3 * 24 * 60 * 1000),
                httpOnly: true,
            }
            res.cookie("token", token, option).status(200).json({
                success: true,
                token,
                user,

            })
        }
        else {
            return res.status(403).json({
                success: false,
                message: "Invalid password",

            });
        }

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "login failed ,please try again later",

        });
    }

};





//CHANGE PASSWORD
// exports.changePassword = async (req, res) => {
//     //get data from req body
//     //get oldpassword,newpassword,confirmpassword
//     //validation
//     //check if oldpassword is correct
//     //update password in database
//     //sent mail--passwor updated
//     //return response
// }

// CHANGE PASSWORD
exports.changePassword = async (req, res) => {
    try {
        // 1. Get data from req body
        const { oldPassword, newPassword, confirmPassword } = req.body;

        // 2. Validation
        if (!oldPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields",
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match",
            });
        }

        // 3. Get user from DB (req.user.id is usually set from authentication middleware)
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // 4. Check if old password is correct
        const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Old password is incorrect",
            });
        }

        // 5. Update password in database (hashing)
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        // 6. Send email — password updated
        try {
            await mailSender(
                user.email,
                "Password Changed",
                `<p>Hello ${user.firstName},</p>
         <p>Your password has been successfully updated.</p>`
            );
        } catch (err) {
            console.error("Error sending password change email:", err);
        }

        // 7. Return response
        return res.status(200).json({
            success: true,
            message: "Password updated successfully",
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};
