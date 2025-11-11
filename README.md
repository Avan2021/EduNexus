# Edunexus (Mini LMS)

## Overview
Edunexus is a mini-LMS (Learning Management System) built with the MERN stack. It supports instructors, students, and admins—offering course management, assignments, lectures (including Cloudinary video upload), real-time chat, and live session management.

## Features
- JWT-based authentication (student, instructor, admin roles)
- Course management (create, edit, delete, enroll)
- Cloudinary-powered video and file uploads (lectures, assignment attachments, submissions)
- Assignments with student upload & instructor/admin grading/feedback
- Real-time course chat
- Admin controls (CRUD users, courses, view/delete submissions/content, manage inappropriate content)
- Role-based UI (students: enroll, submit; instructors/admin: manage, grade, schedule live)

## Setup Instructions
### Prerequisites
- Node.js >= 18
- MongoDB Atlas (recommended) or local MongoDB instance

### Backend Setup (`/server`)
1. `cd server`
2. `npm install`
3. Copy `env.example` to `.env` and update values:
   - `MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/<db-name>?retryWrites=true&w=majority&appName=<app-name>`
   - `JWT_SECRET=your_strong_secret`
   - `CLOUDINARY_CLOUD_NAME=your_cloudname`
   - `CLOUDINARY_API_KEY=your_key`
   - `CLOUDINARY_API_SECRET=your_secret`
   - `PORT=5000` (optional override)
   - `FRONTEND_URL=http://localhost:5173` (or your deployed frontend)
4. (Optional) Run `node check-db.js` to verify the database connection.
5. `npm run dev`

### Frontend Setup (`/client`)
1. `cd client`
2. `npm install`
3. Optional: copy `env.example` to `.env` and set `VITE_API_URL=http://localhost:5000`
4. `npm run dev`

## Demo Credentials
- Admin:
  - Email: admin@edunexus.com
  - Password: admin123
- Instructor:
  - Email: instructor1@edunexus.com
  - Password: instructor123
- Student:
  - Email: student1@edunexus.com
  - Password: student123

(Create users via register or seed manually.)

## Project Layout
- `/server` — Express backend, Mongo models, controllers, routes, configs
- `/client` — React frontend (Vite + TailwindCSS), API helpers, routing, context
- Key env files: `server/.env`, `client/.env` (git-ignored)

## Key Screens
- Login/Register (all roles)
- Course Catalog (students: enroll)
- Instructor Dashboard (manage courses, lectures, assignments, live schedule)
- Admin Dashboard (manage users/courses/content)
- Student Assignment Submissions (with due-date/grade/feedback logic)
- Chat (real-time)
- Live Class management (manual link sharing)

## Additional Notes
- All uploads are via Cloudinary; configure credentials for full video/file support.
- User roles are 'student', 'instructor', 'admin'; controls and visibility change with role.
- All sensitive data is kept out of source—check `.gitignore` for .env handling.
- Use `/api/debug/db-info` (server) or `node check-db.js` to troubleshoot database connections.

