import Appoinment from "../models/appointment.model.js";
import User from "../models/user.model.js";
import AppointmentDay from "../models/workingHours.model.js";
import { sendNotification } from "./notification.controller.js";
import NOTIFICATION_TEMPLATES from "../constants/notificationTemplates.js";
import scheduleNotification, { deleteAgendaJobByDataId } from "../config/schedulingConfig.js";
import isMoreThanOneHourBefore from "../utils/beforeOneHour.js";

// CONSTANT FUNCTION FOR NEW APPOINTMENT
const newAppointment = async (req) => {
    const { id, email, phone, name } = req.session.user;
    const { staffId, service, timeId } = req.body;

    const dateDoc = await AppointmentDay.findOne({ "timeSlots._id": timeId }, { "timeSlots.$": 1 });

    if (!dateDoc || !dateDoc.timeSlots || dateDoc.timeSlots.length === 0) {
        const error = new Error("Time slot not found");
        error.statusCode = 404;
        throw error;
    }

    const slot = dateDoc.timeSlots[0];
    if (!slot.isAvailable) {
        const error = new Error("Time slot already booked");
        error.statusCode = 400;
        throw error;
    }

    // // Format date and time
    const date = slot.time.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const time = slot.time.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    const ids = [id, staffId];
    const users = await User.find({ _id: { $in: ids } }, { username: 1, fcmToken: 1 });

    const userDoc = users.find((e) => e.id === id);
    const staffDoc = users.find((e) => e.id === staffId);
    console.log(userDoc)
    if (!userDoc) throw new Error("User not found");
    if (!staffDoc) throw new Error("Staff not found");

    const appointment = await Appoinment.create({
        userId: id,
        email,
        phone,
        staffId,
        service,
        time: slot.time,
        timeId,
        name,
    });
    const userObj = {
        userId: appointment.userId,
        date,
        time,
        username: userDoc.username,
        service: service,
        fcmToken: userDoc.fcmToken,
    }
    const staffObj = {
        staffId: appointment.staffId,
        date,
        time,
        username: staffDoc.username,
        service: service,
        fcmToken: staffDoc.fcmToken,

    }

    await AppointmentDay.updateOne(
        { "timeSlots._id": timeId },
        { $set: { "timeSlots.$.isAvailable": false } }
    );

    return { appointment, userObj, staffObj };
};

// BOOK NEW APPOINTMENT
export const bookAppoinment = async (req, res, next) => {
    try {
        const { appointment, userObj, staffObj } = await newAppointment(req);
        console.log(userObj.fcmToken)
        // Send Notification for user
        await sendNotification(
            userObj.fcmToken,
            NOTIFICATION_TEMPLATES.BOOKING_CONFIRMED.title,
            NOTIFICATION_TEMPLATES.BOOKING_CONFIRMED.body.replace(/{(\w+)}/g, (match, key) => {
                return userObj[key] || match;
            }),
            userObj.userId
        );

        // // Send Notification for staff
        await sendNotification(
            staffObj.fcmToken,
            NOTIFICATION_TEMPLATES.BOOKING_CONFIRMED_STAFF.title,
            NOTIFICATION_TEMPLATES.BOOKING_CONFIRMED_STAFF.body.replace(/{(\w+)}/g, (match, key) =>
                staffObj[key] || match
            ), staffObj.staffId,
        );
        await scheduleNotification(appointment.time.toISOString(), NOTIFICATION_TEMPLATES.REMINDER_30MIN.title, NOTIFICATION_TEMPLATES.REMINDER_30MIN.body.replace(/{(\w+)}/g, (match, key) => {
            return userObj[key] || match;
        }), userObj.fcmToken, appointment._id, userObj.id);

        res.status(201).json({
            success: true,
            message: "Appointment booked",
            appointment,
        });
    } catch (error) {
        next(error);
    }
}

// GET APPOINTMENTS
export const getAppointments = async (req, res, next) => {
    try {
        const { status } = req.query;

        let filter = {};
        if (status) {
            if (!["confirmed", "completed", "cancelled"].includes(status)) {
                return res.status(400).json({ message: "Invalid status. Use 'confirmed', 'completed', 'cancelled." });
            }
            filter.status = status;
        }

        const appointments = await Appoinment.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Appointments fetched",
            data: { total: appointments.length, appointments },
        });
    } catch (error) {
        next(error);
    }
};

// GET APPOINTMENT BY USER ID
export const getAppointmentsbyUserId = async (req, res, next) => {
    try {
        const { status } = req.query;

        let filter = {
            userId: req.session.user.id
        };
        console.log(filter);

        if (status) {
            if (!["confirmed", "completed", "cancelled"].includes(status)) {
                return res.status(400).json({ message: "Invalid status. Use 'confirmed' or 'completed', 'cancelled." });
            }
            filter.status = status;
        }

        const appointments = await Appoinment.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Appointments fetched",
            data: { total: appointments.length, appointments },
        });
    } catch (error) {
        next(error);
    }
};
// GET APPOINTMENT ASSIGNED TO STAFF
export const getAppointmentsForStaff = async (req, res, next) => {
    try {
        const { status } = req.query;
        const staffId = req.session.user.id;
        if (!staffId) {
            const err = new Error("StaffId cannot empty");
            err.statusCode = 400;
            return next(err);
        }

        let filter = {
            staffId: staffId
        };
        if (status) {
            if (!["confirmed", "completed", "cancelled"].includes(status)) {
                return res.status(400).json({ message: "Invalid status. Use 'confirmed', 'completed' or 'cancelled." });
            }
            filter.status = status;
        }

        const appointments = await Appoinment.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Appointments fetched",
            data: { total: appointments.length, appointments },
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE APPOINTMENT
export const updateAppointment = async (req, res, next) => {
    try {
        const { status } = req.body;
        const { id } = req.params;
        console.log(req.body);
        if (status) {
            if (!["completed", "cancelled"].includes(status)) {
                return res.status(400).json({ message: "Invalid status. Use 'cancelled' or 'completed'." });
            }
        }
        const appointment = await Appoinment.findById(id);
        const user = req.session.user;
        if (user.id !== appointment.userId && !["admin", "staff"].includes(user.role)) {
            const error = new Error("You are not allowed to do that");
            error.statusCode = 404;
            return next(error);
        }
        if (!appointment) {
            const error = new Error("Appointment not found");
            error.statusCode = 404;
            return next(error);
        }

        if (status === "cancelled" && appointment.time) {
            await AppointmentDay.findByIdAndUpdate(
                appointment.time,
                { $set: { isAvailable: true } },
                { new: true, runValidators: true }
            );
        }
        appointment.status = status;
        await appointment.save();

        res.status(200).json({
            message: "Appointment updated successfully",
            appointment
        });
    } catch (error) {
        next(error);
    }
};
// RESCHEDULE APPOINTMENT
export const rescheduleAppointment = async (req, res, next) => {
    try {
        const appoId = req.params.id;
        const bookedAppointment = await Appoinment.findById(appoId);
        if (!bookedAppointment) {
            const error = new Error("Appointment not found");
            error.statusCode = 404;
            return next(error);
        }
        if (bookedAppointment.userId !== req.session.user.id) {
            const error = new Error("You are not allowed to do that");
            error.statusCode = 400;
            return next(error);
        }

        await AppointmentDay.updateOne(
            { "timeSlots._id": bookedAppointment.timeId },
            { $set: { "timeSlots.$.isAvailable": true } }
        );
        const { appointment, userObj, staffObj } = await newAppointment(req);
        // Send Notification for user
        await sendNotification(
            userObj.fcmToken,
            NOTIFICATION_TEMPLATES.RESCHEDULE_CONFIRMED.title,
            NOTIFICATION_TEMPLATES.RESCHEDULE_CONFIRMED.body.replace(/{(\w+)}/g, (match, key) => {
                return userObj[key] || match;
            }),
            bookedAppointment.userId,
        );

        // // Send Notification for staff
        await sendNotification(
            staffObj.fcmToken,
            NOTIFICATION_TEMPLATES.RESCHEDULE_CONFIRMED_STAFF.title,
            NOTIFICATION_TEMPLATES.RESCHEDULE_CONFIRMED_STAFF.body.replace(/{(\w+)}/g, (match, key) => staffObj[key] || match),
            bookedAppointment.staffId,
        );

        await scheduleNotification(appointment.time.toISOString(), NOTIFICATION_TEMPLATES.REMINDER_30MIN.title, NOTIFICATION_TEMPLATES.REMINDER_30MIN.body.replace(/{(\w+)}/g, (match, key) => {
            return userObj[key] || match;
        }), userObj.fcmToken, appointment._id, bookedAppointment.userId);

        // Delete Previous appointment reminder
        await deleteAgendaJobByDataId(appoId)
        await Appoinment.findByIdAndDelete(appoId);
        res.status(201).json({
            success: true,
            message: "Appointment booked",
            appointment,
        });
    } catch (error) {
        next(error);
    }
};

// CANCEL APPOINMENT
export const cancelAppointment = async (req, res, next) => {
    try {
        const appoId = req.params.id;
        const bookedAppointment = await Appoinment.findById(appoId);
        if (!bookedAppointment) {
            const error = new Error("Appointment not found");
            error.statusCode = 404;
            return next(error);
        }
        if (bookedAppointment.userId !== req.session.user.id) {
            const error = new Error("You are not allowed to do that");
            error.statusCode = 400;
            return next(error);
        }

        await AppointmentDay.updateOne(
            { "timeSlots._id": bookedAppointment.timeId },
            { $set: { "timeSlots.$.isAvailable": true } }
        );

        const ids = [bookedAppointment.userId, bookedAppointment.staffId];
        const users = await User.find({ _id: { $in: ids } }, { username: 1, fcmToken: 1, role: 1 });
        console.log(users)
        const userDoc = users.find((e) => e.role === "user");
        const staffDoc = users.find((e) => e.role === "staff");
        console.log(userDoc);
        console.log(staffDoc);
        const userObj = {
            service: bookedAppointment.service[0]
        }
        await Appoinment.findByIdAndDelete(appoId);
        await deleteAgendaJobByDataId(appoId)
        // Send Notification for user
        await sendNotification(
            userDoc.fcmToken,
            NOTIFICATION_TEMPLATES.BOOKING_CANCELED.title,
            NOTIFICATION_TEMPLATES.BOOKING_CANCELED.body.replace(/{(\w+)}/g, (match, key) => {
                return userObj[key] || match;
            }),
            bookedAppointment.userId,
        );

        // // Send Notification for staff
        await sendNotification(
            staffDoc.fcmToken,
            NOTIFICATION_TEMPLATES.BOOKING_CANCELED_STAFF.title,
            NOTIFICATION_TEMPLATES.BOOKING_CANCELED_STAFF.body.replace(/{(\w+)}/g, (match, key) => userObj[key] || match),
            bookedAppointment.staffId,

        );
        res.status(200).json({
            success: true,
            message: "Appointment Cancelled",
        });
    } catch (error) {
        next(error);

    }
}
// COMPLETE APPOINMENT
export const completeAppointment = async (req, res, next) => {
    try {
        const appoId = req.params.id;
        const bookedAppointment = await Appoinment.findById(appoId);
        if (!bookedAppointment) {
            const error = new Error("Appointment not found");
            error.statusCode = 404;
            return next(error);
        }
        if (!req.session.user.role === "admin" || bookedAppointment.staffId !== req.session.user.id) {
            const error = new Error("You are not allowed to do that");
            error.statusCode = 400;
            return next(error);
        }

        const userObj = {
            service: bookedAppointment.service[0]
        }
        const newAppointment = await Appoinment.findByIdAndUpdate(
            appoId,
            { $set: { status: "completed" } },
            { new: true, runValidators: true }
        );
        console.log(newAppointment)
        await deleteAgendaJobByDataId(appoId)
        // Send Notification for user
        await sendNotification(
            userObj.fcmToken,
            NOTIFICATION_TEMPLATES.BOOKING_COMPLETED.title,
            NOTIFICATION_TEMPLATES.BOOKING_COMPLETED.body.replace(/{(\w+)}/g, (match, key) => {
                return userObj[key] || match;
            }),
            bookedAppointment.userId,
        );

        res.status(200).json({
            success: true,
            message: "Appointment Completed",
        });
    } catch (error) {
        next(error);

    }
}


