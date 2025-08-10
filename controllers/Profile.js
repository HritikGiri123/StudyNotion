const profile = require("../models/profile");
const Profile = require("../models/profile")
const User = require("../models/User")


//create profile:already done in Auth.js conroller
//update profile
exports.updateProfile = async (req, res) => {
    try {
        //get data
        const {
            dateOfBirt = "",
            gender,
            contactNumber,
            about = ""
        } = req.body;   //in auth.js in auth middleware we have inserted decode after decoding tokens in user and in auth.js in controller in sign up we have id in user
        //get user id

        const id = req.user.id;
        //validation perform
        if (!dateOfBirt || !gender || !contactNumber || !about) {
            return res.status(400).json({
                success: false,
                msg: "Please fill all fields"
            })
        }
        //find profile
        const usrerDetails = await User.findById(id);
        const profileId = usrerDetails.additionalDetails;
        const profileDetails = await Profile.findById(profileId);

        //update profile
        profileDetails.dateOfBirt = dateOfBirt;
        profileDetails.gender = gender;
        profileDetails.contactNumber = contactNumber;
        profileDetails.about = about;
        profileDetails.save();
        //return response
        res.status(200).json({
            success: true,
            msg: "Profile updated successfully",
            profile: profileDetails

        });


    } catch (error) {
        res.status(400).json({ msg: "Error updating profile" });
    }
};
//delete account
//todo :how can we shedule a job
exports.deleteAccount = async (req, res) => {
    try {
        //get user id:as user is logged in we can get his id as to delete user needs to login first
        const id = req.user.id;
        //validation
        const userDetails = await User.findById(id);

        //if not found user
        if (!userDetails) {
            return res.status(400).json({ msg: "User not found" });
        }
        //delete profile
        await profile
            .findByIdAndDelete({ _id: userDetails.additionalDetails });


        //todo:unenroll user from all enrolled courses

        //delete user
        await User.findByIdAndDelete(id);

        //return response
        return res.status(200).json({
            success: true,
            msg: "Account deleted successfully",

        });


    } catch (error) {
        res.status(400).json({ msg: "Error deleting account" });

    }
}

exports.getAllDetails = async (req, res) => {
    try {
        //to  know the details of user we need id of user ,by using id we can make a db call

        //getid
        const id = req.user.id;

        //validation
        const userDetails = await User.findById(id).populate("additionalDetails").exec(); //we need to use populate as we will have to get profile details for example if we need to get gender we  can't find it into user collection as gender is in profile collection so we need to use populate to get gender from profile collection
        //if not found user
        if (!userDetails) {
            return res.status(400).json({ msg: "User not found" });

        }
   
        //return response

        return res.status(200).json({
            success: true,
            msg: "User details fetched successfully",
            userDetails: userDetails
        });




    } catch (error) {
        res.status(400).json({
            success: false,
            msg: "Error fetching details"
        });
    }
}



