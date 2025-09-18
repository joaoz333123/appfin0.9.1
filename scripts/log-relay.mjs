#!/usr/bin/env node

import { createServer } from "node:http";

const port = Number.parseInt(process.env.APPFIN_LOG_PORT ?? "4399", 10);
const hostname = process.env.APPFIN_LOG_HOST ?? "127.0.0.1";

const sseClients = new Set();

function logEntry(entry) {
  const parts = [
    entry.timestamp ?? new Date().toISOString(),
    `${entry.source}/${entry.phase}`
  ];

  if (entry.method) {
    parts.push(entry.method);
  }

  if (typeof entry.status === "number") {
    parts.push(String(entry.status));
  }

  if (entry.url) {
    parts.push(entry.url);
  }

  console.log(`[appfin][relay] ${parts.join(" | ")}`);

  const payload = `data: ${JSON.stringify(entry)}\n\n`;
  for (const res of sseClients) {
    res.write(payload);
  }
}

const server = createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS, GET");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive"
    });
    res.write("\n");
    sseClients.add(res);
    req.on("close", () => {
      sseClients.delete(res);
    });
    return;
  }

  if (req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("AppFin log relay is running. POST { entries: [] } to forward logs.\n");
    return;
  }

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end();
    return;
  }

  const chunks = [];
  req.on("data", (chunk) => {
    chunks.push(chunk);
  });

  req.on("end", () => {
    res.statusCode = 204;
    res.end();

    const buffer = Buffer.concat(chunks);
    if (!buffer.length) {
      return;
    }

    try {
      const payload = JSON.parse(buffer.toString("utf8"));
      const entries = Array.isArray(payload.entries) ? payload.entries : [];
      entries.forEach(logEntry);
    } catch (error) {
      console.error("[appfin][relay] invalid payload", error);
    }
  });
});

server.listen(port, hostname, () => {
  console.log(
    `[appfin][relay] listening on http://${hostname}:${port} (POST logs, GET /events for SSE)`
  );
});
