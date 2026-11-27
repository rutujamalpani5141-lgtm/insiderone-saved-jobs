
// A small job board with Saved Jobs functionality.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";

const PORT = Number(process.env.PORT ?? 3000);
const SAVED_FILE = new URL("./saved-jobs.json", import.meta.url);

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(body));
}

async function loadSavedJobs() {
  try {
    const raw = await readFile(SAVED_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function saveSavedJobs(savedJobs) {
  await writeFile(SAVED_FILE, JSON.stringify(savedJobs, null, 2));
}

async function readBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
  }
  return body ? JSON.parse(body) : {};
}

export function createApp() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");

      // Get all jobs
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(
          res,
          200,
          searchJobs(jobs, url.searchParams.get("q"))
        );
      }

      // Get saved jobs
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs();
        const savedIds = await loadSavedJobs();

        const savedJobs = savedIds
          .map((id) => findJob(jobs, id))
          .filter(Boolean);

        return sendJson(res, 200, savedJobs);
      }

      // Save a job
      if (req.method === "POST" && url.pathname === "/api/saved") {
        const body = await readBody(req);
        const jobId = body.jobId;

        if (typeof jobId !== "string" || !jobId.trim()) {
          return sendJson(res, 400, { error: "Valid jobId is required" });
        }

        const jobs = await loadJobs();

        if (!findJob(jobs, jobId)) {
          return sendJson(res, 404, { error: "Job not found" });
        }

        const savedIds = await loadSavedJobs();

        if (!savedIds.includes(jobId)) {
          savedIds.push(jobId);
          await saveSavedJobs(savedIds);
        }

        return sendJson(res, 201, { message: "Job saved successfully" });
      }

      // Remove a saved job
      if (
        req.method === "DELETE" &&
        url.pathname.startsWith("/api/saved/")
      ) {
        const jobId = decodeURIComponent(
          url.pathname.slice("/api/saved/".length)
        );

        const savedIds = await loadSavedJobs();

        if (!savedIds.includes(jobId)) {
          return sendJson(res, 404, { error: "Saved job not found" });
        }

        const updatedIds = savedIds.filter((id) => id !== jobId);
        await saveSavedJobs(updatedIds);

        return sendJson(res, 200, { message: "Job removed successfully" });
      }

      // Serve frontend
      if (
        req.method === "GET" &&
        (url.pathname === "/" || url.pathname === "/app.js")
      ) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const body = await readFile(
          new URL(`./public/${file}`, import.meta.url)
        );

        res.writeHead(200, {
          "content-type": `${type}; charset=utf-8`
        });
        return res.end(body);
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      if (err instanceof SyntaxError) {
        return sendJson(res, 400, { error: "Invalid JSON body" });
      }

      console.error(err);
      return sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

// Start server
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createApp().listen(PORT, () => {
    console.log(`Job board on http://localhost:${PORT}`);
  });
}
