import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

import path from "path";

import { connectDB } from "./lib/db.js";

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { app,server } from "./lib/socket.js";


dotenv.config();


const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

// A 10 MB image expands to about 13.34 MB in a base64 JSON request.
app.use(express.json({ limit: "14mb" }));
app.use(express.urlencoded({ limit: "14mb", extended: true }));
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
})
);

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

app.use("/api", (err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status === 413) return res.status(413).json({ message: "Choose an image up to 10 MB." });
    if (err.status === 400) return res.status(400).json({ message: "Invalid request." });
    console.error("API request failed", req.method, req.path, err.name);
    res.status(500).json({ message: "Something went wrong. Please try again." });
});

if(process.env.NODE_ENV==="production"){
    app.use(express.static(path.join(__dirname, "../frontend/dist")));

    // Catch-all route for SPA frontend in production.
    // Use a regex instead of "*" to avoid path-to-regexp errors in Express 5.
    app.get(/.*/, (req, res) =>{
        res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
    })
}

server.listen(PORT, () => {
    console.log("Server listening on port " + PORT);

    connectDB();
});
