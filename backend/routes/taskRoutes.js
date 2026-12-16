import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import auth from "../middleware/auth.js";

const router = express.Router();
router.use(auth);

const priorities = ["Low", "Medium", "High"];

router.get("/stats", async (req, res) => {
  const tasks = await Task.find({ user: req.userId });
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 7);

  res.json({
    total: tasks.length,
    pending: tasks.filter(t => !t.completed && t.dueDate >= now).length,
    completed: tasks.filter(t => t.completed).length,
    overdue: tasks.filter(t => !t.completed && t.dueDate < now).length,
    upcoming: tasks.filter(t => !t.completed && t.dueDate >= now && t.dueDate <= tomorrow).length
  });
});

router.get("/", async (req, res) => {
  const { search, priority, status } = req.query;
  const filter = { user: req.userId };

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  if (priorities.includes(priority)) filter.priority = priority;
  if (status === "completed") filter.completed = true;
  if (status === "pending") filter.completed = false;

  const tasks = await Task.find(filter).sort({ dueDate: 1 });
  res.json(tasks);
});

router.post("/", async (req, res) => {
  const { title, description, priority, dueDate } = req.body;

  if (!title?.trim() || !dueDate || !Number.isFinite(Date.parse(dueDate))) {
    return res.status(400).json({ message: "Valid title and due date are required" });
  }

  if (priority && !priorities.includes(priority)) {
    return res.status(400).json({ message: "Invalid priority" });
  }

  const task = await Task.create({
    user: req.userId,
    title: title.trim(),
    description: description || "",
    priority: priority || "Medium",
    dueDate
  });

  res.status(201).json(task);
});

router.patch("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid task ID" });
  }

  const updates = {};
  const { title, description, priority, dueDate, completed } = req.body;

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Title cannot be empty" });
    }
    updates.title = title.trim();
  }

  if (description !== undefined) updates.description = description;

  if (priority !== undefined) {
    if (!priorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }
    updates.priority = priority;
  }

  if (dueDate !== undefined) {
    if (!Number.isFinite(Date.parse(dueDate))) {
      return res.status(400).json({ message: "Invalid due date" });
    }
    updates.dueDate = dueDate;
  }

  if (completed !== undefined) {
    if (typeof completed !== "boolean") {
      return res.status(400).json({ message: "Invalid completion value" });
    }
    updates.completed = completed;
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid task ID" });
  }

  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.userId
  });

  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted successfully" });
});

export default router;
