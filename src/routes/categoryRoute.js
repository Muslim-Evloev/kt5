import { Router } from "express";
import CategoryController from "../controllers/CategoryController.js";
import auth from "../middleware/auth.js";

const router = new Router();

router.get("/categories", CategoryController.GetAll);
router.get("/categories/:id", CategoryController.GetOne);
router.post("/categories", auth.authUser, auth.isAdmin, CategoryController.Create);
router.patch("/categories/:id", auth.authUser, auth.isAdmin, CategoryController.Update);
router.delete("/categories/:id", auth.authUser, auth.isAdmin, CategoryController.Delete);

export default router;
