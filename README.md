# Chatty

Chatty is a one-to-one messaging app built with React, Vite, Zustand, Express, Socket.IO, MongoDB and Cloudinary.

## Features

- Search contacts, filter by online or unread status, and see the latest message in each conversation.
- Search inside a chat, send multiline messages, and preview photos up to 10 MB.
- Switch chats without losing drafts. Failed sends keep the text and attachment available for retry.
- Edit your display name and profile photo. Choose a light or dark theme and whether Enter sends a message.
- Select **Try the demo** on the sign-in screen to explore sample conversations. The demo keeps messages and profile edits in memory until you leave or refresh. Appearance and keyboard preferences stay on the device.

## Local development

Use Node.js 22.19 or a newer compatible release. Install both packages from the repository root.

```sh
npm ci --prefix backend
npm ci --prefix frontend
```

Create a local `backend/.env` with the following variables. Use a development database and keep real credentials out of version control.

```dotenv
NODE_ENV=development
PORT=5001
MONGODB_URL=mongodb://127.0.0.1:27017/chatty
JWT_SECRET=replace-with-your-own-random-secret
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Start the backend and frontend in separate terminals.

```sh
npm run dev --prefix backend
npm run dev --prefix frontend
```

Open the address Vite prints. It proxies API and Socket.IO traffic to port 5001. Cloudinary credentials are required for real photo uploads. For real-time testing, sign into two different accounts in separate browser profiles.

## Checks

```sh
npm test
npm run lint --prefix frontend
npm run build --prefix frontend
```

The test suite uses Node’s test runner, mocked storage and local Socket.IO connections. It does not require database or Cloudinary credentials.

## Production

Run `npm run build` at the repository root and `npm start --prefix backend` with `NODE_ENV=production`. Express serves the frontend, API and Socket.IO from the same origin. Set the database, JWT and Cloudinary variables on the server. Use HTTPS for production cookies.

The [production service](https://fullstack-chat-app-n5v6.onrender.com) uses Render's **On Commit** setting to build and deploy the frontend and backend together on pushes to `main`. The Render GitHub App needs access to `LokeshDevel/fullstack-chat-app` to receive push events.

To verify a release, compare the commit shown in Render's **Deploys** tab with the commit on GitHub's `main` branch. Wait for **Live**, then open the app. If no deploy appears, check the repository's **Settings → GitHub Apps** for Render and confirm the service still tracks `main`.

Unread counts begin with messages created by this version. Older messages remain visible in history. Conversation search operates on the loaded thread, and live presence uses a single server process.
