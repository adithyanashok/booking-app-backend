import { Router } from "express";
import { addService, deleteService, getAllServices, updateService } from "../controllers/service.controller.js";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.middleware.js";

const serviceRouter = Router();

serviceRouter.post("/", isAuthenticated, authorizeRoles("admin"), addService)
serviceRouter.get("/", isAuthenticated, authorizeRoles("admin", "user"), getAllServices)
serviceRouter.patch("/:serviceId", isAuthenticated, authorizeRoles("admin"), updateService)
serviceRouter.delete("/:serviceId", isAuthenticated, authorizeRoles("admin"), deleteService)

export default serviceRouter;

