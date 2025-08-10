const SubSection = require("../models/SubSection")
const Section = require("../models/Section")
const { uploadImageToCloudinary } = require("../utils/imageUploader");

//create subsection
exports.createSubSection = async (req, res, next) => {


    try {

        //data fetch from req body

        const { sectionId, title, description, timeDuration } = req.body;

        //extract file/video
        const videoUrl = req.file.videofile;


        //validation
        if (!sectionId || !title || !description || !timeDuration || !videoUrl) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the fields"
            })
        }


        //upload video to cloudinary
        const uploadDetails = await uploadImageToCloudinary(videoUrl, process.env.FOLDER_NAME)


        //create a sub section

        const SubsectioDetails = await SubSection.create({
            title: title,
            description: description,
            timeDuration: timeDuration,
            videoUrl: uploadDetails.secure_url,



        })
        //update section with sub section
        const sectionDetails = await Section.findByIdAndUpdate(
            sectionId,
            {
                $push: {
                    subSections: SubsectioDetails._id
                }
            }, { new: true }
        );

        //todo:log the section details here,after adding populate query




        //return response

        return res.status(200).json({
            success: true,
            message: "Sub Section Added Successfully",
            updatedSection,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error creating subsection", error: error.message
        });
    }
};

//todo:update subsection
//todo:delete subsection

