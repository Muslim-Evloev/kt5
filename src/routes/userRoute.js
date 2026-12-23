import { Router } from "express";
import UserController from "../controllers/UserController.js";
import auth from "../middleware/auth.js";

const router = new Router();

router.post("/auth/register", UserController.register);
router.post("/auth/login", UserController.login);
router.get("/profile", auth.authUser, UserController.getProfile);
router.patch("/profile", auth.authUser, UserController.updateProfile);

export default router;
