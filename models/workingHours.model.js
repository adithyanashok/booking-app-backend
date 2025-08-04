import mongoose from "mongoose";

const TimeSlotSchema = new mongoose.Schema({
    time: {
        type: Date,
        required: true
    },
    isAvailable: {
        type: Boolean,
        default: true
    }
});

const AppointmentDaySchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
    },
    timeSlots: {
        type: [TimeSlotSchema],
        required: true
    }
});

const AppointmentDay = mongoose.model('AppointmentDay', AppointmentDaySchema);

export default AppointmentDay;
