const Category = require("../models/category");


//create Tag ka handler function

exports.createCategory = async (req, res) => {
    try {
        //fetch data
        const { name, description } = req.body;
        //  validation

        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields"
            })
        }
        //create entry in db
        const tagDetails = await Tag.create({
            name: name,
            description: description


        });
        console.log(tagDetails);
        //return response
        res.status(201).json({
            success: true,
            message: "Tag created successfully",
            data: tagDetails


        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
};
//getalltags handler function
exports.showAllCategories = async (req, res) => {
    try {
        const allCategories = await Category.find({}, { name: true, description: true });
        //yaha data ham req ki body se bhi nikal sakte hain,destructuring kar ke bhi8
        res.status(200).json({
            success: true,
            message: "Tags fetched successfully",
            data: allCategories,
        })




    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,


        })
    }


};
//categorypagedetails
exports.categoryPageDetails = async (req, res) => {
    try {
        //get category id
        const { categoryId } = req.body;
        //get courses for specific course id
        const selectCategory = await Category.findById(categoryId).populate("courses").exec();

        //validation
        if (!selectCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found",


            })

        }

        //get courses for different category
        const differentCategory = await Category.find({
            _id: { $ne: categoryId },//data of category having id different from categoryId(!categoryId)
        });

        //get top selling courses
        //const topSellingCourses=await Course.find().sort({rating:-1}).limit(4).

        //return response
        res.status(200).json({
            success: true,
            message: "Category details fetched successfully",
            data: selectCategory, differentCategory//send category details and different category details in response

        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,


        });
    }
};

