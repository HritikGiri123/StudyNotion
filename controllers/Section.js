//two steps:1 crete a section ,2 insert created section in course
//create a section
const Section = require("../models/Section")
const Course = require("../models/Course")

//create section:createhandler

exports.createSection = async (req, res) => {
    try {

        //data fetch
        const { sectionName, courseId } = req.body;
        //validation

        if (!sectionName || !courseId) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields"
            });
        }
        //create a section
        const newSection = await Section.create({ sectionName });

        //update course with section objectid

        const updatedCourseDetails = await Course.findByIdAndUpdate(
            courseId,
            {
                $push: {
                    courseContent: newSection._id,

                }
            }, { new: true },
        );
        //todo:use populate to replace section sub section in updatedcoursedetails

        //send response
        res.status(201).json({
            success: true,
            message: "Section created successfully",
            updatedCourseDetails,

        });
    }

    catch (error) {
        return res.status(500).json({
            success: false,
            message: "failed to create section"

        });

    }
}

//UPDATE SECTION:update handler
exports.updateSection = async (req, res) => {

    try {
        //data fetch
        const { sectionName, sectionId } = req.body;

        //data validation
        if (!sectionName || !sectionId) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields"
            });
        }


        //update data:if we are making any change in section we do not need to update course details as in course we hav id of section it will automatically get updated when section is updated

        const section = await Section.findByIdAndUpdate(sectionId,
            { sectionName }, { new: true }
        );

        //return res
        res.status(200).json({
            success: true,
            message: "Section updated successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "failed to update section"
        });
    }
}

//delete section:delete handler
exports.deleteSection = async (req, res) => {
    try {
        //get id :assuming id is passed in req.params
        const sectionId = req.params.id;

        //find by id and delete
        const section = await Section.findByIdAndDelete(sectionId);
        //todo:do we need to delete the entry from courseSechme,as we have inserted it when we have created section 
        //return response
        res.status(200).json({
            success: true,
            message: "Section deleted successfully",
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "failed to delete section"
        });
    }
}