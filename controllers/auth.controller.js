import bcrypt from "bcryptjs";
import User from "../models/user.model.js";

export const signUp = async (req, res, next) => {

    try {
        const { username, email, phone, password, fcmToken } = req.body;
        console.log(req.body);

        if (!username || !email || !phone || !password) {
            const error = new Error("All Field are required");
            error.statusCode = 400;
            next(error)
        }

        const existingUser = await User.findOne({ email })
        if (existingUser) {
            const error = new Error("User already exist");
            error.statusCode = 400;
            next(error)
        }
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(password, salt);
        const newUser = await User.create({
            username,
            email,
            phone,
            password: hash,
            service: req.body.service,
            fcmToken
        })
        req.session.user = {
            id: newUser._id,
            name: newUser.username,
            email: newUser.email,
            phone: newUser.phone,
            role: newUser.role,
        };
        res.status(201).json({
            message: "Account created",
            success: true,
            user: req.session.user,
        });
    } catch (err) {
        next(err)
    }
}

export const signIn = async (req, res, next) => {
    try {
        const { email, password, fcmToken } = req.body;
        if (!email || !password) {
            const error = new Error("All fields are required");
            error.statusCode = 400;
            return next(error);
        }
        const dbUser = await User.findOne({ email });
        if (!dbUser) {
            const error = new Error("User not found");
            error.statusCode = 404;
            return next(error);
        }
        if (dbUser === password) {
            const error = new Error("Password doesn't exist");
            error.statusCode = 401;
            return next(error);
        }

        if (dbUser) {
            dbUser.fcmToken = fcmToken;
            await dbUser.save();
        }

        req.session.user = {
            id: dbUser.id,
            name: dbUser.username,
            email: dbUser.email,
            phone: dbUser.phone,
            role: dbUser.role,

        };
        res.status(200).json({
            message: "Login success",
            success: true,
            user: req.session.user,
        });
    } catch (error) {
        next(error);
    }
}

export const logout = (req, res, next) => {
    try {
        req.session.destroy((err) => {
            if (err) {
                const error = new Error('Error logging out');
                error.statusCode = 500;
                return next(error);
            }

            res.clearCookie('connect.sid', {
                path: '/',
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
            });

            res.status(200).json({
                success: true,
                message: 'Logged out successfully',
            });
        });
    } catch (err) {
        next(err);
    }
};
