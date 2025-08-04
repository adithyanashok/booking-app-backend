import admin from "../config/firebaseConfig.js";
import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";

export const sendNotification = async (fcmToken, title, body, userId) => {
    try {
        const messaging = admin.messaging();
        if (fcmToken) {
            const message = {
                notification: {
                    title: title,
                    body: body,
                },
                token: fcmToken
            };
            const res = await messaging.send(message);
            const notificationData = { userId, notification: body }
            const newNotification = await Notification.create(notificationData)
            console.log(body + userId)
        }
    } catch (error) {
        console.error('Error sending message:', error);
    }
}

export const getNotification = async (req, res, next) => {
    try {
        const { id } = req.session.user;
        const notifications = await Notification.find({ userId: id })
        res.status(200).json({
            success: true,
            message: "Notifications fetched successfullt",
            notifications
        })
    } catch (error) {
        next(error)
    }
}