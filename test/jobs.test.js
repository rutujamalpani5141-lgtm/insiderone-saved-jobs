
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server.js";
import { findJob, loadJobs, searchJobs } from "../lib/jobs.js";

test("loads the jobs file", async () => {
  const jobs = await loadJobs();
  assert.ok(jobs.length >= 8);
  assert.ok(jobs.every((j) => j.id && j.title));
});

test("search matches title, company and place, ignoring case", async () => {
  const jobs = await loadJobs();
  assert.equal(searchJobs(jobs, "intern").length, jobs.length);
  assert.deepEqual(searchJobs(jobs, "REMOTE").map((j) => j.id), ["j1", "j3", "j6", "j8"]);
  assert.deepEqual(searchJobs(jobs, "kosha").map((j) => j.id), ["j4"]);
  assert.equal(searchJobs(jobs, "").length, jobs.length);
});

test("findJob returns null for an unknown id", async () => {
  const jobs = await loadJobs();
  assert.equal(findJob(jobs, "j2").company, "Kite Learning");
  assert.equal(findJob(jobs, "nope"), null);
});

// Helper to start the application for API testing.
async function withServer(callback) {
  const server = createApp();

  await new Promise((resolve) => server.listen(0, resolve));

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    await callback(baseUrl);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((err) => err ? reject(err) : resolve());
    });
  }
}

test("GET /api/saved returns saved jobs", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/saved`);
    assert.equal(response.status, 200);

    const jobs = await response.json();
    assert.ok(Array.isArray(jobs));
  });
});

test("POST /api/saved saves a valid job", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: "j1" })
    });

    assert.equal(response.status, 201);
  });
});

test("POST /api/saved prevents duplicate jobs", async () => {
  await withServer(async (baseUrl) => {
    const save = () => fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: "j1" })
    });

    await save();
    await save();

    const response = await fetch(`${baseUrl}/api/saved`);
    const jobs = await response.json();

    assert.equal(jobs.filter((job) => job.id === "j1").length, 1);
  });
});

test("POST /api/saved rejects an unknown job", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: "unknown" })
    });

    assert.equal(response.status, 404);
  });
});

test("DELETE /api/saved/:jobId removes a saved job", async () => {
  await withServer(async (baseUrl) => {
    await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: "j1" })
    });

    const response = await fetch(`${baseUrl}/api/saved/j1`, {
      method: "DELETE"
    });

    assert.equal(response.status, 200);
  });
});
