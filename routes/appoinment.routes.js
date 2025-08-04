import { Router } from "express";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.middleware.js";
import { bookAppoinment, cancelAppointment, completeAppointment, getAppointments, getAppointmentsbyUserId, getAppointmentsForStaff, rescheduleAppointment, updateAppointment } from "../controllers/appoinment.controller.js";

const appoinmentRouter = Router();

appoinmentRouter.post("/", isAuthenticated, bookAppoinment);
appoinmentRouter.get("/", isAuthenticated, authorizeRoles("admin"), getAppointments);
appoinmentRouter.get("/staff", isAuthenticated, authorizeRoles("admin", "staff"), getAppointmentsForStaff);
appoinmentRouter.patch("/update/:id", isAuthenticated, updateAppointment);
appoinmentRouter.get("/user", isAuthenticated, getAppointmentsbyUserId);
appoinmentRouter.post("/reschedule/:id", isAuthenticated, rescheduleAppointment);
appoinmentRouter.post("/cancel/:id", isAuthenticated, cancelAppointment);
appoinmentRouter.patch("/complete/:id", isAuthenticated, completeAppointment);


export default appoinmentRouter;

