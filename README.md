# Student Task Planner – Classroom Edition

A real-time collaborative Kanban board platform designed for students and teachers.

## Features

- **Authentication**: JWT-based auth with httpOnly cookies.
- **Role-based Access**: "Teacher" and "Student" roles with different permissions.
- **Classroom System**: Teachers create classrooms and generate join codes. Students join using codes.
- **Kanban Boards**: Drag & drop tasks with real-time synchronization across clients.
- **Task Management**: Create, move, update, and delete tasks with priorities and tags.
- **Real-time**: Powered by Socket.io for instant updates.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Zustand, @dnd-kit/core.
- **Backend**: Node.js, Express, TypeScript, MongoDB, Socket.io, JWT.
- **Shared**: Shared TypeScript types for full-stack consistency.

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- MongoDB (Running locally or on Atlas)

### Installation

1. Clone the repository
2. Install dependencies for all parts:
   ```bash
   # Root
   npm install
   
   # Shared (if needed, though it's local)
   
   # Server
   cd server
   npm install
   
   # Client
   cd ../client
   npm install
   ```

### Configuration

1. Create a `.env` file in the `server` directory (use `.env.example` as a template):
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/student-task-planner
   JWT_SECRET=your_jwt_secret
   REFRESH_SECRET=your_refresh_secret
   CLIENT_URL=http://localhost:5173
   ```

2. Create a `.env` file in the `client` directory:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

### Running the Application

1. **Start the Backend**:
   ```bash
   cd server
   npm run dev
   ```

2. **Start the Frontend**:
   ```bash
   cd client
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

- `/client`: React application.
- `/server`: Express backend.
- `/shared`: Shared TypeScript types.
# Assignly
