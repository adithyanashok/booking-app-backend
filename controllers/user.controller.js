import User from "../models/user.model.js";

export const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find();
        res.status(200).json({
            success: true,
            message: "Users fetched",
            users,
        })
    } catch (error) {
        next(error);
    }
}

export const getUser = async (req, res, next) => {
    try {

        if (req.params.id != req.session.user.id && req.session.user.role != "admin") {
            const error = new Error("You are not allowed to do that");
            error.statusCode = 400;
            return next(error);
        }
        const user = await User.findById(req.params.id)

        if (!user) {
            const error = new Error("User not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            message: "Users fetched",
            user,
        })
    } catch (error) {
        next(error);
    }
}

export const updateUser = async (req, res, next) => {

    try {
        const { id } = req.session.user;
        const userData = {
            username: req.body.username,
            email: req.body.email,
            phone: req.body.phone
        };
        console.log(userData)
        const user = await User.findById(id);
        if (!user) {
            const error = new Error("user not found");
            error.statusCode = 404;
            next(error);

        }

        const updatedUser = await User.findByIdAndUpdate(
            id, {
            $set: userData
        }, {
            new: true, runValidators: true
        },)

        req.session.user = {
            id: updatedUser._id,
            name: updatedUser.username,
            email: updatedUser.email,
            phone: updatedUser.phone,
            role: updatedUser.role,
        };
        console.log(updatedUser)
        res.status(200).json({
            success: true,
            message: "user updated successfully",
            user: req.session.user,
        });
    } catch (error) {
        next(error);
    }
}