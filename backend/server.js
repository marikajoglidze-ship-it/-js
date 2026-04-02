import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

// middleware
app.use(express.json());
app.use(cors());

// storage
let tasks = [];

// TEST
app.get("/", (req, res) => {
  res.send("OK");
});

// GET ALL
app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

// CREATE
app.post("/api/tasks", (req, res) => {

  if (!req.body.title) {
    return res.status(400).json({ error: "Title is required" });
  }

  const task = {
    id: Date.now(),
    ...req.body
  };

  tasks.push(task);

  res.status(201).json(task);
});

// UPDATE
app.put("/api/tasks/:id", (req, res) => {

  const id = Number(req.params.id);

  let found = false;

  tasks = tasks.map(task => {
    if (task.id === id) {
      found = true;
      return { ...task, ...req.body };
    }
    return task;
  });

  if (!found) {
    return res.status(404).json({ error: "Task not found" });
  }

  res.json({ message: "Task updated" });
});

// DELETE
app.delete("/api/tasks/:id", (req, res) => {

  const id = Number(req.params.id);

  const newTasks = tasks.filter(task => task.id !== id);

  if (newTasks.length === tasks.length) {
    return res.status(404).json({ error: "Task not found" });
  }

  tasks = newTasks;

  res.json({ message: "Task deleted" });
});

// SUMMARY
app.get("/api/tasks/summary", (req, res) => {

  const total = tasks.length;

  const pending = tasks.filter(t => t.status === "pending").length;
  const done = tasks.filter(t => t.status === "done").length;
  const high = tasks.filter(t => t.priority === "high").length;

  const totalMinutes = tasks.reduce((sum, t) => {
    return sum + Number(t.estimatedMinutes || 0);
  }, 0);

  res.json({
    total,
    pending,
    done,
    high,
    totalMinutes
  });
});

// DAILY PLAN
app.get("/api/plan/today", (req, res) => {

  let activeTasks = tasks.filter(t => t.status !== "done");

  activeTasks.sort((a, b) => {

    const order = { high: 3, medium: 2, low: 1 };

    if (order[b.priority] !== order[a.priority]) {
      return order[b.priority] - order[a.priority];
    }

    return new Date(a.deadline || 0) - new Date(b.deadline || 0);
  });

  res.json(activeTasks);
});

// START
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});