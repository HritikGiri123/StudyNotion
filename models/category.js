const mongoose = require("mongoose");
const categorySchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    course: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "courses",
    },
    ] //can be multiple courses coressponding to a category that is why we are using array
});
module.exports = mongoose.model("Category", categorySchema);