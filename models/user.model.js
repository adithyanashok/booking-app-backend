import mongoose from "mongoose";


const userModel = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Name can't be empty"],
    },
    service: {
        type: [String],
    },
    image: {
        type: String,
    },
    email: {
        type: String,
        required: [true, "Email can't be empty"],
        trim: true,
        unique: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please enter a valid email address"],
        lowercase: true
    },
    phone: {
        type: String,
        required: [true, "Phone can't be empty"],
        // unique: true,
    },
    password: {
        type: String,
        required: [true, "Password can't be empty"],
        minLenght: 6,
    },
    fcmToken: {
        type: String,
    },
    role: {
        type: String,
        default: "user",
    }
}, { timestamps: true })

const User = mongoose.model("User", userModel);

export default User;