import { Router } from "express";
import * as c from "../controllers/dashboard.controller.js";
import {authenticate} from "../middleware/auth.middleware.js"

const dashboadRouter = Router();
dashboadRouter.use(authenticate);
dashboadRouter.get("/overview", c.getOverview);
dashboadRouter.get("/productivity", c.getProductivity);
dashboadRouter.get("/recent-projects", c.getRecentProjects);
dashboadRouter.get("/upcoming-tasks", c.getUpcomingTasks);
dashboadRouter.get("/activities", c.getActivities);

export default dashboadRouter;
