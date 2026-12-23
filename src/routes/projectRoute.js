import { Router } from "express";
import ProjectController from "../controllers/ProjectController.js";
import auth from "../middleware/auth.js";

const router = new Router();

router.get("/projects", ProjectController.GetAll);
router.get("/projects/:id", ProjectController.GetOne);
router.post("/projects", auth.authUser, ProjectController.Create);
router.patch("/projects/:id", auth.authUser, ProjectController.Update);
router.delete("/projects/:id", auth.authUser, ProjectController.Delete);

export default router;
