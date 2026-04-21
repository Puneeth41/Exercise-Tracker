const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

// in-memory storage
let users = [];
let exercises = [];

let userIdCounter = 1;

// ROOT (important)
app.get("/", (req, res) => {
  res.send("Exercise Tracker API 🚀");
});


// ✅ 1. CREATE USER
app.post("/api/users", (req, res) => {
  const username = req.body.username;

  const newUser = {
    username,
    _id: String(userIdCounter++)
  };

  users.push(newUser);

  res.json(newUser);
});


// ✅ 2. GET ALL USERS
app.get("/api/users", (req, res) => {
  res.json(users);
});


// ✅ 3. ADD EXERCISE
app.post("/api/users/:_id/exercises", (req, res) => {
  const userId = req.params._id;
  const { description, duration, date } = req.body;

  const user = users.find(u => u._id === userId);

  if (!user) {
    return res.json({ error: "User not found" });
  }

  const exerciseDate = date
    ? new Date(date)
    : new Date();

  const exercise = {
    userId,
    description,
    duration: Number(duration),
    date: exerciseDate
  };

  exercises.push(exercise);

  res.json({
    _id: user._id,
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date.toDateString()
  });
});


// ✅ 4. GET LOGS
app.get("/api/users/:_id/logs", (req, res) => {
  const userId = req.params._id;
  const { from, to, limit } = req.query;

  const user = users.find(u => u._id === userId);

  if (!user) {
    return res.json({ error: "User not found" });
  }

  let userExercises = exercises.filter(e => e.userId === userId);

  // filter by date
  if (from) {
    const fromDate = new Date(from);
    userExercises = userExercises.filter(e => e.date >= fromDate);
  }

  if (to) {
    const toDate = new Date(to);
    userExercises = userExercises.filter(e => e.date <= toDate);
  }

  // limit
  if (limit) {
    userExercises = userExercises.slice(0, Number(limit));
  }

  const log = userExercises.map(e => ({
    description: e.description,
    duration: e.duration,
    date: e.date.toDateString()
  }));

  res.json({
    username: user.username,
    _id: user._id,
    count: log.length,
    log
  });
});


// START SERVER
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});