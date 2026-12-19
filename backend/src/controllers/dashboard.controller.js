import mongoose from "mongoose";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Activity from "../models/Activity.js";
import { withProgress } from "../utils/helpers.js";

const TZ = "Asia/Kolkata"; // change if your users are elsewhere

export const getOverview = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const [
      totalProjects,
      completedProjects,
      totalTasks,
      completedTasks,
      overdueTasks,
    ] = await Promise.all([
      Project.countDocuments({ userId }),
      Project.countDocuments({ userId, status: "completed" }),
      Task.countDocuments({ userId }),
      Task.countDocuments({ userId, status: "completed" }),
      Task.countDocuments({
        userId,
        status: { $ne: "completed" },
        dueDate: { $lt: now },
      }),
    ]);

    res.json({
      data: {
        totalProjects,
        completedProjects,
        totalTasks,
        completedTasks,
        pendingTasks: totalTasks - completedTasks,
        overdueTasks,
      },
    });
  } catch (e) {
    next(e);
  }
};

export const getProductivity = async (req, res, next) => {
  try {
    const days = 7;
    const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }); // YYYY-MM-DD
    const keys = Array.from({ length: days }, (_, i) =>
      fmt.format(new Date(Date.now() - (days - 1 - i) * 864e5)),
    );

    const rows = await Task.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(String(req.user.id)),
          status: "completed",
          completedAt: { $gte: new Date(Date.now() - (days + 1) * 864e5) },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$completedAt",
              timezone: TZ,
            },
          },
          completed: { $sum: 1 },
        },
      },
    ]);
    const map = new Map(rows.map((r) => [r._id, r.completed]));

    res.json({
      data: keys.map((date) => ({
        date,
        day: new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }),
        completed: map.get(date) || 0,
      })),
    });
  } catch (e) {
    next(e);
  }
};

export const getRecentProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    res.json({ data: await withProgress(req.user.id, projects) });
  } catch (e) {
    next(e);
  }
};

export const getUpcomingTasks = async (req, res, next) => {
  try {
    const data = await Task.find({
      userId: req.user.id,
      status: { $ne: "completed" },
      dueDate: { $gte: new Date() },
    })
      .sort({ dueDate: 1 })
      .limit(5)
      .populate("projectId", "name")
      .lean();
    res.json({ data });
  } catch (e) {
    next(e);
  }
};

export const getActivities = async (req, res, next) => {
  try {
    const data = await Activity.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    res.json({ data });
  } catch (e) {
    next(e);
  }
};
