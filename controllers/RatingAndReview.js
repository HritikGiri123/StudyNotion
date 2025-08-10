const RatingAndReview=require("../models/RatingAndReview");
const Course=require("../models/Course");
const { default: mongoose } = require("mongoose");

//create rating

exports.createRating=async (req,res)=>{
    try{
            //get userid
            const userId=req.user.id;

            //fetch data from req body
            const {courseId,rating,review}=req.body;

            //check if user is enrolled or not


            // const isEnrolled=await Course.findOne({where:{id:courseId,userId}});

            //or we can also do

            const courseDetails=await Course.findOne(
                {_id:courseId,
                    studentsEnrolled
                    :{$eleMatch:{$eq:userId}}
                }
            );

            if(!courseDetails){
                return res.status(404).json({
                    success:false,
                    message:"not enrolled in course"});
            }

            //check if user alredy reviewd the course or not
            const alreadyReviewed=await RatingAndReview.findOne(
                {
                   userId: userId,
                    courseId:courseId,
                }
            );


            

           

            if(alreadyReviewed){
                return res.status(400).json({
                    success:false,
                    message:"already reviewed the course"

                });
            }
             //create a rating and review

             const ratingReview=await RatingAndReview.create({
                rating,review,
                course:courseId,
                user:userId,
             });
            //update course with new rating and review

             const updatedCourseDetails=await Course.findByIdAndUpdate(
               {_id:courseId}, 
                {
                    $push:{
                        ratingsAndReviews:ratingReview._id,
                    }
                },{new:true}
            );
            console.log(updatedCourseDetails);

            //return response
            return res.status(201).json({
                success:true,
                message:"review created successfully",
                ratingReview

            });

    }catch(error){
        res.status(500).json({message:error.message});
    }
}


//get average rating

exports.getAverageRating=async (req,res)=>{

    try{

         //get course id
    const courseId=req.body.courseId;

    //calculate average rating
    const result=await RatingAndReview.aggregate([
        {
            $match:{
                course:new mongoose.Types.ObjectId(courseId),
            },
        },
        {
                $group:{
                    _id:null,
                    averageRating:{$avg:"$rating"},
                },
            },
        

    ]);


    //return rating
    if(result.length>0){
        return res.status(200).json({
            success:true,
            message:"average rating found",
            averageRating:result[0].averageRating,//aggegate function returns array
        });
    }

    //if no ratingreview found
return res.status(200).json({
    success:true,
    message:"no ratingreview found",
    averageRating:0
});



    }catch(error){
        res.status(500).json({message:error.message});
    }

   
}

//get all ratings and review
exports.getAllRating= async(req,res)=>{

    try{
        //find all ratings and reviews
        const allReviews=await RatingAndReview.find({})
                            .sort({rating:"desc"})
                            .populate({
                                path:"user",
                                select:"firstName lastName  email  image",

                            }).populate({
                                path:"course",
                                select:"courseName"
                            }).exec();

                        //return rseponse all rating and review

                        return res.status(200).json({
                            success:true,
                            message:"all ratings and reviews found",
                            allReviews:allReviews
                        });

    }catch(error){
        res.status(500).json({message:error.message});
    }
}