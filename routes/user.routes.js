import { Router } from "express";
import { getAllUsers, getUser, updateUser } from "../controllers/user.controller.js";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.middleware.js";

const userRouter = Router();

userRouter.get("/", isAuthenticated, authorizeRoles("admin"), getAllUsers);
userRouter.get("/:id", isAuthenticated, authorizeRoles("admin", "user"), getUser);
userRouter.patch("/", isAuthenticated, authorizeRoles("user"), updateUser);

export default userRouter;

