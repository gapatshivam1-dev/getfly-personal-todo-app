# GetFly Personal To-Do App

A full-stack, multi-user Personal To-Do application developed for GetFly Technologies Internship Development Assignment 1 (December 2026).

## Features
- User registration, login and logout
- JWT-based authentication
- Secure password hashing
- Create, view, edit and delete personal tasks
- Mark tasks as completed or pending
- Task priorities and due dates
- Search and filter tasks
- Dashboard with task statistics and progress
- User profile update and password change
- Private tasks for each authenticated user

## Technology Stack
- Frontend: React.js, Vite, JavaScript, CSS, Axios
- Backend: Node.js, Express.js
- Database: MongoDB and Mongoose
- Authentication: JWT and bcryptjs

## Project Structure
- backend/: Express API, models, middleware and routes
- frontend/: React application, styles and API services
- README.md: Project documentation

## Requirements
- Node.js and npm
- MongoDB or MongoDB Atlas
- Git

## Installation and Setup

### 1. Clone the repository
Replace YOUR_GITHUB_REPOSITORY_URL with the actual repository URL after uploading the project.

    git clone YOUR_GITHUB_REPOSITORY_URL
    cd GetFly-Todo-App

### 2. Backend setup

    cd backend
    npm install

Create a backend/.env file with your own configuration:

    PORT=5000
    MONGODB_URI=your_mongodb_connection_string
    JWT_SECRET=your_long_random_secret

Start the backend:

    npm run dev

Backend address: http://localhost:5000

### 3. Frontend setup

Open a second terminal in the project folder:

    cd frontend
    npm install

Create frontend/.env with:

    VITE_API_URL=http://localhost:5000/api

Start the frontend:

    npm run dev

Open http://localhost:5173 in your browser.

## API Endpoints

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/auth/profile | View profile |
| PATCH | /api/auth/profile | Update profile |
| PATCH | /api/auth/change-password | Change password |

### Tasks

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/tasks | View personal tasks |
| GET | /api/tasks/stats | Task statistics |
| POST | /api/tasks | Create task |
| PATCH | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

## Security
- Passwords are hashed before storage.
- JWT authentication protects private API routes.
- Task operations are restricted to the authenticated user's own tasks.
- Database credentials and JWT secrets are stored in environment files.
- Never commit real .env files or credentials.

## Assignment Details
- Organization: GetFly Technologies
- Assignment: Internship Development Assignment 1
- Project: Personal To-Do App
- Date: December 2026

## Screenshots

### Screenshot 1
![Application Screenshot 1](screenshots/screenshot-1.png)

### Screenshot 2
![Application Screenshot 2](screenshots/screenshot-2.png)

### Screenshot 3
![Application Screenshot 3](screenshots/screenshot-3.png)

### Screenshot 4
![Application Screenshot 4](screenshots/screenshot-4.png)
