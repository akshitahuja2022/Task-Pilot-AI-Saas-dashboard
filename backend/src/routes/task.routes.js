import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import validateObjectId from "../middleware/validateObjectId.js";
import {
  createTaskSchema,
  updateTaskSchema,
  taskStatusSchema,
} from "../validators/projectTask.validators.js";
import * as c from "../controllers/task.controller.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();
router.use(authenticate);
router
  .route("/")
  .post(validate(createTaskSchema), c.createTask)
  .get(c.getTasks);
router.patch(
  "/:id/status",
  validateObjectId,
  validate(taskStatusSchema),
  c.updateTaskStatus,
);
router
  .route("/:id")
  .all(validateObjectId)
  .get(c.getTask)
  .patch(validate(updateTaskSchema), c.updateTask)
  .delete(c.deleteTask);
export default router;
