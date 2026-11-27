# Job Board with Saved Jobs

A small job board application built as an insiderOne Full Stack Developer work sample. The jobs and companies are fictional.

## Features

- View available internship opportunities.
- Search jobs by title, company, or location.
- Save jobs using the **Save Job** button.
- View all saved jobs in the Saved Jobs section.
- Remove saved jobs using the **Remove** button.
- Prevent duplicate saved jobs.
- Keep saved jobs stored even after refreshing the page.
- Display clear errors for invalid or unknown job IDs.

## Technologies Used

- Node.js
- HTML
- CSS
- JavaScript
- JSON file storage
- Node.js built-in test runner

## Requirements

- Node.js 20 or newer.
- No external packages or database required.

## How to Run

1. Open the project folder in VS Code.
2. Open the terminal.
3. Start the application:


npm start


4. Open the application in your browser:


http://localhost:3000


## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/jobs` | Get all jobs |
| GET | `/api/jobs?q=keyword` | Search jobs |
| POST | `/api/saved` | Save a job |
| GET | `/api/saved` | Get all saved jobs |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

### Save a Job

Send a POST request to `/api/saved` with the job ID:


{
  "jobId": "j1"
}


### Storage

Saved job IDs are stored in `saved-jobs.json` on the server.

This allows saved jobs to remain available after refreshing the browser or restarting the application.

## How to Run Tests

Run the following command:

npm test


The tests use Node.js's built-in test runner.

The test suite checks job loading, searching, finding jobs, saving jobs, preventing duplicates, handling unknown job IDs, retrieving saved jobs, and removing saved jobs.

**Test result:** 8 tests passed, 0 failed.

## Technical Decision

I used a JSON file (`saved-jobs.json`) instead of a database to store saved job IDs.

I chose this approach because the assignment specifically requires file-based storage and does not require a database. It keeps the application simple and avoids additional dependencies.

## Future Improvements

- Add user authentication so each user can manage their own saved jobs.
- Improve the user interface with better notifications.
- Add pagination and more job filters.
- Improve error handling and data validation.