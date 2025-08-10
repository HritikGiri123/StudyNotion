const User = require("../models/User")
const mailSender = require("../utils/mailSender")
const bcrypt = require('bcrypt');


//1 step

//resetpasswordtoken:mail send karne ka kam

exports.resetPasswordToken = async (req, res, next) => {
    //get email from req body
    try {
        const { email } = req.body;
        //check user for this email,email  validation
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.json({
                success: false,
                message: "User not registered/found",
            });
        }
        //generate token
        const token = crypto.randomUUID();
        //update user with token and expiration time
        const updatedDetails = await User.findOneAndUpdate(
            { email: email },//find based on email
            {//update following entry in db
                resetPasswordToken: token,
                resetPasswordTokenExpiration: Date.now() + 5 * 60 * 1000,
            }, { new: true }//return updated document in response if not use new it will return old document
        )
        //create url
        const url = `http://localhost:3000/update-password/${token}`
        //sent mail having url
        await mailSender(
            email,
            "Reset Password link",
            `Click on the link to reset password: ${url}`
        );
        //return response
        return res.json({
            success: true,
            message: "Password reset link sent to your email",
        });
    } catch (error) {
        console.log(error);
        return res.json({
            success: false,
            message: "Error occurred while sending password reset link",
        })


    }




}

//2 step

//resetpassword:password update/reset karne ka kam
exports.resetPassword = async (req, res) => {
    try {
        //data fetch
        //token ham url se bhi le sakte ,body me token front end ne dala hai as req coming from frontend
        const { password, confirmPassword, token } = req.body;

        //validation
        if (password != confirmPassword) {
            return res.json({
                success: false,
                message: "Password and confirm password do not match",

            });

        }


        //get user detail
        const userDetails = await User.findOne({ token: token });


        //if no entry-invalid token
        if (!userDetails) {
            return res.json({
                success: false,
                message: "Invalid token",
            });
        }



        //token time check if expired or not
        if (userDetails.resetPasswordExpires < Date.now()) {
            return res.json({
                success: false,
                message: "Token expired",
            });
        }


        //hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        //update user with new password
        await User.findOneAndUpdate(
            { token: token },
            { password: hashedPassword },
            { new: true }
        );



        //return response
        return res.status(200).json({
            success: true,
            message: "Password updated successfully",
        }

        )

    }
    catch (error) {
        console.log(error);
        return res.json({
            success: false,
            message: "Error occurred while resetting password",
        });
    }
}