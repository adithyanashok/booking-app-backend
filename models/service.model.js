import mongoose from "mongoose";


const serviceModel = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name can't be empty"],
    },
    description: {
        type: String,
        required: [true, "Description can't be empty"],

    },
    duration: {
        type: String,
        required: [true, 'Service duration is required'],
    },
    amount: {
        type: Number,
        required: [true, 'Service price is required'],
        min: [0, 'Price must be positive'],
    },
    image: {
        type: String,
        required: [true, 'Service image is required'],
    }
}, { timestamps: true })

const Service = mongoose.model("Service", serviceModel);

export default Service;