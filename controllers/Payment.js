const { default: mongoose } = require("mongoose");
const { instance } = require("../config/razorpay");
const Course = require("../models/Course");
const User = require("../models/User");
const mailSender = require("../utils/mailSender");

//capture the payment and initiate razorpay order

exports.capturePayment = async (req, res, next) => {
    //get courseid and user id from req.body
    const { course_id } = req.body;
    const userid = req.User.id;
    //validation
    if (!course_id) {
        return res.status(400).json({ message: "Course id is required" });
    }
    //check if course exists
    let course;
    try {
        course = await Course.findById(course_id);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        //check if user already exist
        const uid = mongoose.Types.ObjectId(userid);//convert userid into object as it is as string type in model of course
        if (course.studentsEnrolled.include(uid)) {
            return res.status(400).json({
                success: false,
                message: "You have already enrolled in this course"
            });

        }

    } catch (error) {
        console.error(error);
        return res.status(400).json({ message: "Course not found" });
    }

    //order create
    const amount = course.price;
    const currency = "INR";
    const option = {
        amount: amount * 100,
        currency: currency,
        receipt: Math.random(Date.now().toString),
        notes: {
            courseId: course_id,
            userId: userid

        }
    };
    try {
        const paymentResponse = await instance.orders.create(option);
        console.log(paymentResponse);
        // return response
        return res.status(200).json({
            success: true,
            courseName: course.courseName,
            courseDescription: course.courseDescription,
            thumbnail: course.thumbnail,
            orderId: paymentResponse.id,
            currency: paymentResponse.currency,
            amount: paymentResponse.amount

        });

    } catch (error) {
        console.error(error);
        return res.status(400).json({
            success: false,
            message: "cannot initiate payment"
        });

    }






};

exports.varifySignature = async (req, res) => {
    const webhookSecret = "12345678"
    const signature = req.headers["x-razorpay-signature"];

    const shasum = crypto.createHmac("sha256", webhookSecret); //to encrypt hashify  our webhooksecret 
    shasum.update(JSON.stringify(req.body));//to convert it into string
    const digest = shasum.digest("hex");

    if (signature == digest) {
        console.log("payment is authorised");

        const { courseId, userId } = req.body.payload.payment.entity.notes;//no need to validate userid and courseid as we have  feed them in our option
        try {
            //fulfill the option
            //find the course and enroll user in it
            const enrolledCourse = await Course.findOneAndUpdate(
                { _id: courseId },
                {
                    $push: {
                        studentsEnrolled: userId
                    }
                },
                { new: true },
            );

            if (!enrolledCourse) {
                return res.status(400).json({
                    success: false,
                    message: "course not found"


                });
            }
            console.log(enrolledCourse);
            //find the user and add the course to his enrolled courses
            const enrolledStudent = await User.findOneAndUpdate(
                { _id: userId },
                {
                    $push: {
                        courses: courseId
                    }
                }
                , { new: true },
            );
            console.log(enrolledStudent);

            //todo:confirmation mail send to email for this we need confirmationmail templet 
            //todo:send confirmation mail to user

            const emaailResponse = await mailSender(
                enrolledStudent.email,
                "congratulations from studyNotion",
                "you have been enrolled in the course ",
            );

            console.log(emaailResponse);

            //return response
            return res.status(200).json({
                success: true,
                message: "course enrolled successfully",

            });


        } catch (error) {
            console.error(error);
            return res.status(400).json({
                success: false,
                message: "cannot verify signature"
            });
        }
    }

    else {
        return res.status(400).json({
            success: false,
            message: "invalid request"


        });
    }

}
