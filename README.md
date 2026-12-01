# Login and Registration Project

Initial project setup for a React/Vite frontend and an Express backend. Authentication and MongoDB will be added in a later part.

## Requirements

- Node.js and npm

## Install dependencies

From the project root, install each app's dependencies:

```sh
cd frontend
npm install
cd ../backend
npm install
```

## Run the frontend

In one terminal:

```sh
cd frontend
npm run dev
```

Vite prints the local URL (usually `http://localhost:5173`).

## Run the backend

In another terminal:

```sh
cd backend
npm run dev
```

The backend listens on `http://localhost:3000`. Check `GET http://localhost:3000/api/health` for the health response.
