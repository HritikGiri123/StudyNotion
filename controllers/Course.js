const Course = require("../models/Course");
const User = require("../models/User");
const Category = require("../models/category")
const { uploadImageToCloudinary } = require("../utils/imageUploader");

//create courses handler function
exports.createCourseHandler = async (req, res) => {
    try {

        //fetch data
        const { courseName, courseDescription, whatYouWillLearn, price, category, tag } = req.body;

        //get thumbnails
        const thumbnails = req.files.thumbnails;

        //validation

        if (!courseName || !courseDescription || !whatYouWillLearn || !price || !tag || !thumbnails) {
            return res.status(400).json({
                success: false,

                message: "Please fill all fields"
            });
        }

        //check for instructor because we need details of instructor as it is needed
        const instructorId = req.user._id;
        const instructorDetails = await User.findById(instructorId);
        console.log(instructorDetails);
        //todo :if userid and instructorid are same or different

        //check if course already exists

        if (!instructorDetails) {

            return res.status(400).json({
                success: false,
                message: "You must be logged in to create a course"
            });
        }
        //check category valid or not
        const categoryExists = await Category.findById({ category });
        if (!categoryExists) {
            return res.status(400).json({
                success: false,
                message: "Invalid tag"
            });
        }
        //upload image
        const thumbnailImage = await uploadImageToCloudinary(thumbnails, process.env.FOLDER_NAME);

        //create an entry in db
        const course = new Course({
            courseName,
            courseDescription,
            instructor: instructorDetails._id,
            whatYouWillLearn,
            price,

            category: categoryExists._id,//can find from input as tag is given as input or can find from tagExist which we have found based on id
            thumbnail: thumbnailImage.secure_url,
        });

        //add new course to userschema of instructor
        await User.findByIdAndUpdate(
            { id: instructorDetails._id },
            {
                $push: {
                    courses: course._id
                }
            }, { new: true }, //it is done so that it return updated schema

        );

        //update the tag schema :write for it


        //return response
        return res.status(201).json({
            success: true,
            message: "Course created successfully",
            data: newCourses,

        });


    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "failed to create course"
        });
    }

};

//GET ALL COURSES
exports.getAllCourses = async (req, res) => {
    try {
        const allCourses = await Course.find({}, {
            courseName: true,
            price: true,
            courseDescription: true,
            instructor: true,

            thumbnail: true,
            studentsEnrolled: true,
        }).populate("instructor").exec();

        //return response

        return res.status(200).json({
            success: true,
            message: "Courses fetched successfully",
            data: allCourses
        })



    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "failed to get all courses"
        });
    }
}

//get course details

exports.getCourseDetails = async (req, res) => {
    try { } catch (error) {

        //get id
        // const courseId=req.params.id;
        const { courseId } = req.body;

        //find course details based on id

        //visit again ......
        const courseDetails = await Course.find(
            { _id: courseId }
        ).populate(
            {
                path: "instructor",
                populate: {
                    path: "additionalDetails",
                },
            }
        ).populate("category")
            .populate("ratingAndreviews"
                .populat({
                    path: "courseContent",
                    populate: {
                        path: "subsection",
                    },
                })
            ).exec();

        //validation

        if (!courseDetails) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
                data: courseDetails
            });
        }
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "failed to get course details"
        });
    }
};