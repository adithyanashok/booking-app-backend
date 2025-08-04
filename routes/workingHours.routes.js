import { Router } from "express";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.middleware.js";
import { addDateTime, deleteDate, getAllDateTime, getAvailableDateTime, updateAvailability } from "../controllers/workingHours.controller.js";

const workingHoursRouter = Router();

workingHoursRouter.post("/", isAuthenticated, authorizeRoles("admin"), addDateTime);
workingHoursRouter.get("/", isAuthenticated, authorizeRoles("admin"), getAllDateTime);
workingHoursRouter.get("/available", isAuthenticated, getAvailableDateTime);
workingHoursRouter.delete("/:id", isAuthenticated, authorizeRoles("admin"), deleteDate);
workingHoursRouter.patch("/:id", isAuthenticated, authorizeRoles("admin"), updateAvailability);

export default workingHoursRouter;

