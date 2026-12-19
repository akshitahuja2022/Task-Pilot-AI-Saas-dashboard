import { Router } from "express";
import {authenticate} from "../middleware/auth.middleware.js"
import validateObjectId from "../middleware/validateObjectId.js";
import {
  createProjectSchema,
  updateProjectSchema,
} from "../validators/projectTask.validators.js";
import { validate } from "../middleware/validate.middleware.js";
import * as c from "../controllers/project.controller.js";

const router = Router();
router.use(authenticate);
router
  .route("/")
  .post(validate(createProjectSchema), c.createProject)
  .get(c.getProjects);
router
  .route("/:id")
  .all(validateObjectId)
  .get(c.getProject)
  .patch(validate(updateProjectSchema), c.updateProject)
  .delete(c.deleteProject);

  
export default router;
