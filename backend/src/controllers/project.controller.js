import Project from "../models/Project.js";
import Task from "../models/Task.js";
import {
  escapeRegex,
  getPagination,
  pageMeta,
  pick,
  logActivity,
  withProgress,
} from "../utils/helpers.js";

const FIELDS = ["name", "description", "status", "startDate", "deadline"];
const SORTS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  deadline: { deadline: 1 },
  "-deadline": { deadline: -1 },
};

export const createProject = async (req, res, next) => {
  try {
    const project = await Project.create({
      ...pick(req.body, FIELDS),
      userId: req.user.id,
    });
    logActivity(
      req.user.id,
      "project_created",
      `Created project "${project.name}"`,
      "project",
      project._id,
    );
    res.status(201).json({message: "Projects Created Successfully", data: project });
  } catch (e) {
    next(e);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    const { search, status, sort = "latest" } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const filter = { userId: req.user.id };
    if (status && status !== "all") filter.status = status;
    if (search)
      filter.name = { $regex: escapeRegex(String(search)), $options: "i" };

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .sort(SORTS[sort] || SORTS.latest)
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
    ]);

    res.json({
      data: await withProgress(req.user.id, projects),
      pagination: pageMeta(total, page, limit),
    });
  } catch (e) {
    next(e);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).lean();
    if (!project) return res.status(404).json({ message: "Project not found" });

    const tasks = await Task.find({
      projectId: project._id,
      userId: req.user.id,
    })
      .sort({ dueDate: 1 })
      .populate("projectId", "name")
      .lean();
    const [withStats] = await withProgress(req.user.id, [project]);

    res.json({ data: { ...withStats, tasks } });
  } catch (e) {
    next(e);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: pick(req.body, FIELDS) },
      { new: true, runValidators: true },
    );
    if (!project) return res.status(404).json({ message: "Project not found" });
    logActivity(
      req.user.id,
      "project_updated",
      `Updated project "${project.name}"`,
      "project",
      project._id,
    );
    res.json({message: "Project Updated Successfully", data: project });
  } catch (e) {
    next(e);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!project) return res.status(404).json({ message: "Project not found" });
    await Task.deleteMany({ projectId: project._id, userId: req.user.id }); // cascade
    logActivity(
      req.user.id,
      "project_deleted",
      `Deleted project "${project.name}"`,
      "project",
      project._id,
    );
    res.json({ message: "Project deleted" });
  } catch (e) {
    next(e);
  }
};
