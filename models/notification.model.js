import mongoose from "mongoose";


const notificationModel = new mongoose.Schema({
    userId: {
        type: String,
        required: [true, "UserId can't be empty"],
    },
    notification: {
        type: String,
        required: [true, "Notification can't be empty"],

    },
}, { timestamps: true })

const Notification = mongoose.model("Notification", notificationModel);

export default Notification;