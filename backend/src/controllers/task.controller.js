import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import {
  escapeRegex,
  getPagination,
  pageMeta,
  pick,
  logActivity,
  PRIORITY_RANK,
} from "../utils/helpers.js";

const FIELDS = [
  "title",
  "description",
  "projectId",
  "priority",
  "status",
  "dueDate",
];
const SORTS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  priority: { priorityRank: -1, dueDate: 1 },
  deadline: { dueDate: 1 },
};

const ownsProject = (projectId, userId) =>
  mongoose.isValidObjectId(projectId) &&
  Project.exists({ _id: projectId, userId });

// keeps priorityRank and completedAt in sync with priority/status
const derived = (data) => {
  const extra = {};
  if (data.priority) extra.priorityRank = PRIORITY_RANK[data.priority];
  if (data.status)
    extra.completedAt = data.status === "completed" ? new Date() : null;
  return extra;
};

export const createTask = async (req, res, next) => {
  try {
    const data = pick(req.body, FIELDS);
    console.log("body projectId:", data.projectId);
    console.log("req.user.id:", String(req.user.id));
    console.log("project doc:", await Project.findById(data.projectId));
    if (!(await ownsProject(data.projectId, req.user.id))) {
      return res.status(400).json({ message: "Invalid project" });
    }
    const task = await Task.create({
      ...data,
      ...derived(data),
      userId: req.user.id,
    });
    await task.populate("projectId", "name");
    logActivity(
      req.user.id,
      "task_created",
      `Created task "${task.title}"`,
      "task",
      task._id,
    );
    res.status(201).json({ data: task });
  } catch (e) {
    next(e);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const {
      projectId,
      priority,
      status,
      search,
      dueFrom,
      dueTo,
      sort = "latest",
    } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = { userId: req.user.id };
    if (projectId && mongoose.isValidObjectId(projectId))
      filter.projectId = projectId;
    if (priority && priority !== "all") filter.priority = priority;
    if (status && status !== "all") filter.status = status;
    if (search)
      filter.title = { $regex: escapeRegex(String(search)), $options: "i" };
    if (dueFrom || dueTo) {
      filter.dueDate = {};
      if (dueFrom) filter.dueDate.$gte = new Date(dueFrom);
      if (dueTo) {
        const end = new Date(dueTo);
        end.setHours(23, 59, 59, 999);
        filter.dueDate.$lte = end;
      }
    }

    const [data, total] = await Promise.all([
      Task.find(filter)
        .sort(SORTS[sort] || SORTS.latest)
        .skip(skip)
        .limit(limit)
        .populate("projectId", "name")
        .lean(),
      Task.countDocuments(filter),
    ]);

    res.json({ data, pagination: pageMeta(total, page, limit) });
  } catch (e) {
    next(e);
  }
};

export const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).populate("projectId", "name");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ data: task });
  } catch (e) {
    next(e);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const data = pick(req.body, FIELDS);
    if (data.projectId && !(await ownsProject(data.projectId, req.user.id))) {
      return res.status(400).json({ message: "Invalid project" });
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { ...data, ...derived(data) } },
      { new: true, runValidators: true },
    ).populate("projectId", "name");
    if (!task) return res.status(404).json({ message: "Task not found" });
    logActivity(
      req.user.id,
      "task_updated",
      `Updated task "${task.title}"`,
      "task",
      task._id,
    );
    res.json({ data: task });
  } catch (e) {
    next(e);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { status, ...derived({ status }) } },
      { new: true, runValidators: true },
    ).populate("projectId", "name");
    if (!task) return res.status(404).json({ message: "Task not found" });
    logActivity(
      req.user.id,
      status === "completed" ? "task_completed" : "task_moved",
      status === "completed"
        ? `Completed task "${task.title}"`
        : `Moved "${task.title}" to ${status}`,
      "task",
      task._id,
    );
    res.json({ data: task });
  } catch (e) {
    next(e);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    logActivity(
      req.user.id,
      "task_deleted",
      `Deleted task "${task.title}"`,
      "task",
      task._id,
    );
    res.json({ message: "Task deleted" });
  } catch (e) {
    next(e);
  }
};
