import mongoose from "mongoose";
import AppointmentDay from "./workingHours.model.js";


const appoinmentModel = new mongoose.Schema({
    staffId: {
        type: String,
        required: [true, "StaffId can't be empty"],
    },
    userId: {
        type: String,
        required: [true, "userId can't be empty"],
    },
    service: {
        type: [String],
        required: [true, "Choose at least one service"],
    },
    email: {
        type: String,
        required: [true, "Email can't be empty"],
        trim: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please enter a valid email address"],
        lowercase: true
    },
    phone: {
        type: String,
        required: [true, "Phone can't be empty"],
    },
    name: {
        type: String,
        required: [true, "name can't be empty"],
    },
    timeId: {
        type: String,
        required: [true, "Choose a date time"],
    },
    time: {
        type: Date,
        required: [true, "Choose a date time"],
    },
    status: {
        type: String,
        enum: ["confirmed", "completed", "cancelled"],
        default: "confirmed",
    }
}, { timestamps: true })

const Appoinment = mongoose.model("Appoinment", appoinmentModel);

export default Appoinment;