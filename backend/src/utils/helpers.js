import mongoose from "mongoose";
import Activity from "../models/Activity.js";
import Task from "../models/Task.js";

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getPagination = (query, maxLimit = 100) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit) || 10, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

export const pageMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.max(Math.ceil(total / limit), 1),
});

export const pick = (obj, keys) =>
  keys.reduce(
    (acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc),
    {},
  );

// fire-and-forget, never blocks or breaks the request
export const logActivity = (userId, action, message, entityType, entityId) =>
  Activity.create({ userId, action, message, entityType, entityId }).catch(
    () => {},
  );

export const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };

// attaches totalTasks / completedTasks / progress to lean project objects
export const withProgress = async (userId, projects) => {
  if (!projects.length) return [];
  const stats = await Task.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(String(userId)),
        projectId: { $in: projects.map((p) => p._id) },
      },
    },
    {
      $group: {
        _id: "$projectId",
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
        },
      },
    },
  ]);
  const map = new Map(stats.map((s) => [String(s._id), s]));
  return projects.map((p) => {
    const s = map.get(String(p._id)) || { total: 0, completed: 0 };
    return {
      ...p,
      totalTasks: s.total,
      completedTasks: s.completed,
      progress: s.total ? Math.round((s.completed / s.total) * 100) : 0,
    };
  });
};
