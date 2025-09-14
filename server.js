// server.js
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'posts.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// load existing posts (if file exists)
let posts = [];
try {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    posts = JSON.parse(raw) || [];
  }
} catch (err) {
  console.error('Could not load posts.json:', err);
  posts = [];
}

function savePosts() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2));
  } catch (err) {
    console.error('Failed to save posts:', err);
  }
}

// API: get posts
app.get('/api/posts', (req, res) => {
  res.json(posts);
});

// API: add a post
app.post('/api/posts', (req, res) => {
  const { code } = req.body;
  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ error: 'Code cannot be empty' });
  }
  const newPost = { id: Date.now(), code: code.trim() };
  posts.unshift(newPost);
  savePosts();
  res.json(newPost);
});

// (optional) clear posts during dev - remove in production
app.post('/api/clear', (req, res) => {
  posts = [];
  savePosts();
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Code Dump running at http://localhost:${PORT}`);
});



