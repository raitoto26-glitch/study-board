const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(express.json());

const db = new sqlite3.Database("database.db");

// テーブル作成
db.run(`
CREATE TABLE IF NOT EXISTS threads (
  id INTEGER PRIMARY KEY,
  title TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY,
  thread_id INTEGER,
  content TEXT
)
`);
db.run(`
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY,
  thread_id INTEGER,
  content TEXT,
  name TEXT,
  created_at TEXT
)
`);

// スレ作成
app.post("/threads", (req, res) => {
  const { title } = req.body;
  db.run("INSERT INTO threads (title) VALUES (?)", [title]);
  res.send("ok");
});

// スレ一覧
app.get("/threads", (req, res) => {
  db.all("SELECT * FROM threads", (err, rows) => {
    res.json(rows);
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("server running");
});
app.post("/threads/:id/comments", (req, res) => {
  const threadId = req.params.id;
  const { content, name } = req.body;

  const finalName = name || "名無し";
  const now = new Date().toLocaleString();

  db.run(
    "INSERT INTO comments (thread_id, content, name, created_at) VALUES (?, ?, ?, ?)",
    [threadId, content, finalName, now],
    () => {
      res.send("comment added");
    }
  );
});
app.get("/threads/:id/comments", (req, res) => {
  const threadId = req.params.id;

  db.all(
    "SELECT * FROM comments WHERE thread_id = ?",
    [threadId],
    (err, rows) => {
      res.json(rows);
    }
  );
});
app.use(express.static("."));