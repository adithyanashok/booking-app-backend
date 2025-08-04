import express from 'express'
import { isAuthenticated } from '../middlewares/auth.middleware.js';
import { getNotification } from '../controllers/notification.controller.js';

const notificationRouter = express();


notificationRouter.get("/", isAuthenticated, getNotification)

export default notificationRouter;