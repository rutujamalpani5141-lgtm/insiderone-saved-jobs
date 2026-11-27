
const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved-jobs");

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();

  list.innerHTML = "";

  for (const job of jobs) {
    const li = document.createElement("li");

    li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month. `;

    const button = document.createElement("button");
    button.textContent = "Save Job";

    button.addEventListener("click", async () => {
      const response = await fetch("/api/saved", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ jobId: job.id })
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error);
        return;
      }

      alert("Job saved successfully!");
      showSavedJobs();
    });

    li.append(button);
    list.append(li);
  }
}

async function showSavedJobs() {
  const res = await fetch("/api/saved");
  const jobs = await res.json();

  savedList.innerHTML = "";

  if (jobs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No saved jobs yet.";
    savedList.append(li);
    return;
  }

  for (const job of jobs) {
    const li = document.createElement("li");

    li.textContent = `${job.title} at ${job.company}, ${job.location}. `;

    const button = document.createElement("button");
    button.textContent = "Remove";

    button.addEventListener("click", async () => {
      const response = await fetch(
        `/api/saved/${encodeURIComponent(job.id)}`,
        { method: "DELETE" }
      );

      if (response.ok) {
        showSavedJobs();
      } else {
        alert("Unable to remove job.");
      }
    });

    li.append(button);
    savedList.append(li);
  }
}

search.addEventListener("input", () => show(search.value));

show();
showSavedJobs();
