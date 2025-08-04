import { Router } from "express";
import { logout, signIn, signUp } from "../controllers/auth.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const authRouter = Router();


authRouter.post("/sign-up", signUp)
authRouter.post("/sign-in", signIn)
authRouter.post("/logout", isAuthenticated, logout)
authRouter.post("/password-reset", (req, res) => { })




export default authRouter;