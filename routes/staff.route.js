import { Router } from "express";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.middleware.js";
import { addStaff, deleteStaff, getAllStaff, getAvailableStaff, getStaff, updateStaff } from "../controllers/staff.controller.js";

const staffRouter = Router();

staffRouter.post("/", isAuthenticated, authorizeRoles("admin"), addStaff);
staffRouter.get("/", isAuthenticated, authorizeRoles("admin"), getAllStaff);
staffRouter.get("/:id", isAuthenticated, authorizeRoles("admin", "staff"), getStaff);
staffRouter.patch("/:id", isAuthenticated, authorizeRoles("admin"), updateStaff);
staffRouter.delete("/:id", isAuthenticated, authorizeRoles("admin"), deleteStaff);
staffRouter.get("/available/:service", isAuthenticated, getAvailableStaff);

export default staffRouter;

