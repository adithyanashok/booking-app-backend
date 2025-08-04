import AppointmentDay from "../models/workingHours.model.js";

export const addDateTime = async (req, res, next) => {
    try {
        console.log(req.body);

        const { date, timeSlots } = req.body;

        if (!date || !timeSlots) {
            const error = new Error("Date can't be empty");
            error.statusCode = 400;
            return next(error);
        }
        const newDate = await AppointmentDay.create(
            req.body
        );
        res.status(201).json({
            success: true,
            message: "New date time added",
            newDate,
        })
    } catch (error) {
        next(error);
    }
}

export const getAllDateTime = async (req, res, next) => {
    try {

        const date = await AppointmentDay.find();
        res.status(200).json({
            success: true,
            message: "date fetched",
            date,
        })
    } catch (error) {
        next(error);
    }
}

export const getAvailableDateTime = async (req, res, next) => {
    try {

        const date = await AppointmentDay.aggregate([
            {
                $match: { "timeSlots.isAvailable": true }
            },
            {
                $project: {
                    date: 1,
                    timeSlots: {
                        $filter: {
                            input: "$timeSlots",
                            as: "slot",
                            cond: { $eq: ["$$slot.isAvailable", true] }
                        }
                    }
                }
            },
            {
                $sort: { date: 1 }
            }
        ]);
        res.status(200).json({
            success: true,
            message: "date fetched",
            date,
        })
    } catch (error) {
        next(error);
    }
}

export const deleteDate = async (req, res, next) => {

    try {
        const { id } = req.params;

        const date = await AppointmentDay.findOne({
            "timeSlots._id": id
        },
            { "timeSlots.$": 1 });
        if (!date) {
            const error = new Error("date not found");
            error.statusCode = 404;
            next(error);

        }
        await AppointmentDay.deleteOne(
            { "timeSlots._id": id },

        );

        res.status(200).json({
            success: true,
            message: "Deleted",
        });
    } catch (error) {
        next(error);
    }
}

export const updateAvailability = async (req, res, next) => {

    try {
        const { id } = req.params;
        if (!id) {
            const error = new Error("Id is empty");
            error.statusCode = 400;
            return next(error);
        }

        const date = await AppointmentDay.findOne({
            "timeSlots._id": id
        },
            { "timeSlots.$": 1 });
        if (!date) {
            const error = new Error("date not found");
            error.statusCode = 404;
            next(error);

        }

        const updatedDate = await AppointmentDay.updateOne(
            { "timeSlots._id": id },
            { $set: { "timeSlots.$.isAvailable": !date.timeSlots[0].isAvailable } }
        );
        res.status(200).json({
            success: true,
            message: "Availability changed",
            data: updatedDate,
        });
    } catch (error) {
        next(error);
    }
}