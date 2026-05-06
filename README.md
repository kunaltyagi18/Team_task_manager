# Team Task Manager Full Stack App

This is a simple MERN full-stack project for creating projects, assigning tasks, tracking task status, and using role-based access for Admin and Member users.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router
- Backend: Node.js, Express.js, MongoDB, Mongoose
- Authentication: JWT
- Roles: Admin and Member

## Features

- Signup and Login
- JWT protected APIs
- Admin can create, update and delete projects
- Admin can add members to projects
- Admin can create and assign tasks to project members
- Members can view assigned projects and tasks
- Members can update only their task status
- Dashboard shows total, todo, in-progress, completed and overdue tasks

## Folder Structure

```
team-task-manager-updated
├── backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend
    ├── src
    │   ├── api
    │   ├── components
    │   ├── context
    │   ├── pages
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Backend Setup

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Update `.env` with your MongoDB connection string:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

## Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend will run on:

```txt
http://localhost:5173
```

Backend will run on:

```txt
http://localhost:5000
```

## Test Flow

1. Create one Admin account.
2. Create one or more Member accounts.
3. Login as Admin.
4. Create a project and add members.
5. Create tasks and assign them to project members.
6. Login as Member and update task status.
7. Check dashboard stats.

## Deployment Notes for Railway

Deploy backend separately on Railway:

- Root directory: `backend`
- Start command: `npm start`
- Add environment variables from `.env`

Deploy frontend separately:

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to your deployed backend API URL ending with `/api`
