import { Server } from "socket.io";
import http from "node:http";
import express from "express";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const online = new Map();

io.engine.use(cookieParser());
io.use((socket, next) => {
  try {
    const session = jwt.verify(socket.request.cookies.jwt, process.env.JWT_SECRET);
    socket.data.userId = session.userId;
    socket.data.expires = session.exp * 1000;
    next();
  } catch {
    next(new Error("Session expired"));
  }
});

io.on("connection", socket => {
  const { userId, expires } = socket.data;
  const timer = setTimeout(() => socket.disconnect(true), expires - Date.now());
  socket.join(userId);
  online.set(userId, (online.get(userId) || 0) + 1);
  io.emit("getOnlineUsers", [...online.keys()]);

  socket.on("disconnect", () => {
    clearTimeout(timer);
    if (online.get(userId) > 1) {
      online.set(userId, online.get(userId) - 1);
    } else {
      online.delete(userId);
      io.emit("getOnlineUsers", [...online.keys()]);
    }
  });
});

export { io, app, server };
