const http = require("http");
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const DEFAULT_PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = __dirname;

const db = new Database(path.join(ROOT, "carousel.db"));
db.exec(`CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY, data TEXT NOT NULL)`);
db.exec(`CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

const stateGet = db.prepare(`SELECT data FROM state WHERE id = 1`);
const stateUpsert = db.prepare(
  `INSERT INTO state (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data`
);

const postsList = db.prepare(`SELECT id, name, updated_at FROM posts ORDER BY updated_at DESC`);
const postGet = db.prepare(`SELECT data FROM posts WHERE id = ?`);
const postInsert = db.prepare(`INSERT INTO posts (name, data) VALUES (?, ?)`);
const postUpdate = db.prepare(`UPDATE posts SET name = ?, data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`);
const postDelete = db.prepare(`DELETE FROM posts WHERE id = ?`);
const postRename = db.prepare(`UPDATE posts SET name = ? WHERE id = ?`);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function send(res, statusCode, body, contentType) {
  res.writeHead(statusCode, { "Content-Type": contentType });
  res.end(body);
}

function resolveFile(urlPath) {
  const cleanPath = urlPath === "/" ? "/index.html" : urlPath;
  const normalized = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, "");
  return path.join(ROOT, normalized);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function logDebugPayload(payload) {
  const stamp = new Date().toISOString();
  console.log(`[carousel-debug] ${stamp}`);
  console.log(JSON.stringify(payload, null, 2));
}

const server = http.createServer(async (req, res) => {
  const requestPath = req.url.split("?")[0];

  if (requestPath === "/api/state") {
    if (req.method === "GET") {
      const row = stateGet.get();
      send(res, 200, row ? row.data : "null", "application/json; charset=utf-8");
      return;
    }
    if (req.method === "POST") {
      try {
        const body = await readBody(req);
        JSON.parse(body);
        stateUpsert.run(body);
        send(res, 200, '{"ok":true}', "application/json; charset=utf-8");
      } catch {
        send(res, 400, '{"error":"invalid json"}', "application/json; charset=utf-8");
      }
      return;
    }
  }

  if (requestPath === "/api/posts") {
    if (req.method === "GET") {
      const rows = postsList.all();
      send(res, 200, JSON.stringify(rows), "application/json; charset=utf-8");
      return;
    }
    if (req.method === "POST") {
      try {
        const body = await readBody(req);
        const { name, data } = JSON.parse(body);
        const info = postInsert.run(name, JSON.stringify(data));
        send(res, 201, JSON.stringify({ id: info.lastInsertRowid }), "application/json; charset=utf-8");
      } catch (err) {
        send(res, 400, JSON.stringify({ error: err.message }), "application/json; charset=utf-8");
      }
      return;
    }
  }

  const postMatch = requestPath.match(/^\/api\/posts\/(\d+)$/);
  if (postMatch) {
    const id = parseInt(postMatch[1]);
    if (req.method === "GET") {
      const row = postGet.get(id);
      if (!row) return send(res, 404, '{"error":"not found"}', "application/json");
      send(res, 200, row.data, "application/json; charset=utf-8");
      return;
    }
    if (req.method === "PUT") {
      try {
        const body = await readBody(req);
        const { name, data } = JSON.parse(body);
        postUpdate.run(name, JSON.stringify(data), id);
        send(res, 200, '{"ok":true}', "application/json; charset=utf-8");
      } catch (err) {
        send(res, 400, JSON.stringify({ error: err.message }), "application/json; charset=utf-8");
      }
      return;
    }
    if (req.method === "DELETE") {
      postDelete.run(id);
      send(res, 200, '{"ok":true}', "application/json; charset=utf-8");
      return;
    }
    if (req.method === "PATCH") {
      try {
        const body = await readBody(req);
        const { name } = JSON.parse(body);
        postRename.run(name, id);
        send(res, 200, '{"ok":true}', "application/json; charset=utf-8");
      } catch (err) {
        send(res, 400, JSON.stringify({ error: err.message }), "application/json; charset=utf-8");
      }
      return;
    }
  }

  if (requestPath === "/api/debug" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const payload = JSON.parse(body);
      logDebugPayload(payload);
      send(res, 200, '{"ok":true}', "application/json; charset=utf-8");
    } catch {
      send(res, 400, '{"error":"invalid json"}', "application/json; charset=utf-8");
    }
    return;
  }

  const filePath = resolveFile(requestPath);
  if (!filePath.startsWith(ROOT)) {
    send(res, 403, "Forbidden", "text/plain; charset=utf-8");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      if (error.code === "ENOENT") {
        if (requestPath.startsWith("/api/")) {
          send(res, 404, '{"error":"API endpoint not found"}', "application/json; charset=utf-8");
        } else {
          send(res, 404, "Not found", "text/plain; charset=utf-8");
        }
        return;
      }
      send(res, 500, "Internal server error", "text/plain; charset=utf-8");
      return;
    }
    const extension = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[extension] || "application/octet-stream";
    send(res, 200, data, contentType);
  });
});

function startServer(port) {
  server.listen(port, HOST, () => {
    console.log(`Journey Notes Carousel running at http://${HOST}:${port}`);
  });
}

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    const nextPort = error.port + 1;
    console.log(`Port ${error.port} is busy, trying http://${HOST}:${nextPort} ...`);
    server.listen(nextPort, HOST);
    return;
  }
  throw error;
});

startServer(DEFAULT_PORT);
