import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
export const addStaff = async (req, res, next) => {
    try {
        const { username, email, phone, password, service, image, role } = req.body;

        if (!username || !service || !image || !email || !role || !phone || !password) {
            const error = new Error("All fields are required");
            error.statusCode = 400;
            return next(error);
        }
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(password, salt);
        const staff = await User.create({
            username,
            email,
            phone,
            password: hash,
            service,
            image,
            role
        });
        res.status(201).json({
            success: true,
            message: "New staff added",
            staff,
        })
    } catch (error) {
        next(error);
    }
}

export const getAllStaff = async (req, res, next) => {
    try {
        const staff = await User.find({ role: "staff" });
        res.status(200).json({
            success: true,
            message: "staff fetched",
            staff,
        })
    } catch (error) {
        next(error);
    }
}

export const getAvailableStaff = async (req, res, next) => {
    const { service } = req.params;
    console.log(service);

    try {
        const staff = await User.find({ role: "staff", service: { $in: [service] } }, { username: 1, image: 1, _id: 1 });
        res.status(200).json({
            success: true,
            message: "staff fetched",
            staff,
        })
    } catch (error) {
        next(error);
    }
}

export const updateStaff = async (req, res, next) => {

    try {
        const { id } = req.params;
        if (req.session.user.role != "admin") {
            const error = new Error("You are not allowed to do that");
            error.statusCode = 400;
            return next(error);
        }
        const staffData = {
            username: req.body.username,
            email: req.body.email,
            phone: req.body.phone,
            service: req.body.service,
            role: req.body.role,
            image: req.body.image,
        };
        const user = await User.findById(id);
        if (!user) {
            const error = new Error("staff not found");
            error.statusCode = 404;
            next(error);

        }

        const updatedStaff = await User.findByIdAndUpdate(
            id, {
            $set: staffData
        }, {
            new: true, runValidators: true
        }, { password: 0, role: 0 }).select('-password -role');
        res.status(200).json({
            success: true,
            message: "staff updated successfully",
            data: updatedStaff,
        });
    } catch (error) {
        next(error);
    }
}

export const deleteStaff = async (req, res, next) => {

    try {
        const { staffId } = req.params;

        const staff = await User.findById(staffId);
        if (!staff) {
            const error = new Error("Staff not found");
            error.statusCode = 404;
            next(error);

        }
        await Service.findByIdAndDelete(
            staffId
        )

        res.status(200).json({
            success: true,
            message: "Deleted",
        });
    } catch (error) {
        next(error);
    }
}

export const getStaff = async (req, res, next) => {
    try {

        if (req.params.id != req.session.user.id && req.session.user.role != "admin" | "staff") {
            const error = new Error("You are not allowed to do that");
            error.statusCode = 400;
            return next(error);
        }
        const staff = await User.findById(req.params.id)

        if (!staff) {
            const error = new Error("staff not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            message: "staff fetched",
            staff,
        })
    } catch (error) {
        next(error);
    }
}