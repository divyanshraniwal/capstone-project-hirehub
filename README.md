# HireHub – Job Portal

A MERN full-stack job portal based on the supplied specification.

## Included features
- Roles: `candidate`, `recruiter`, `admin`
- JWT authentication with bcrypt password hashing
- Recruiter job CRUD, search by title/location/type, pagination
- Candidate profile and resume text/link
- One application per candidate per job (MongoDB compound unique index)
- Application status flow: applied, shortlisted, rejected, hired
- Live candidate notifications with Socket.IO
- Recruiter dashboard with applications-per-job and status counts
- Admin overview and user/job management endpoints

## Requirements
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
npm install
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## First admin account
Register normally, then change that user's role to `admin` directly in MongoDB:
```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```
Public registration intentionally allows only candidate and recruiter roles.

## Notes
- Resume may be entered as plain text or a URL. This starter project does not upload binary files.
- Socket.IO notifications are emitted to the candidate's private user room after a recruiter changes application status.
- For production, add HTTPS, stricter rate limiting, email verification, file storage, audit logs, and stronger deployment secrets.
