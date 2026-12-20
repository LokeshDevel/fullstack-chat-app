import express from "express";
import mongoose from "mongoose";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getMessages, sendMessage, getUsersForSidebar, markRead } from "../controllers/message.controller.js";

const router = express.Router();
router.use(protectRoute);
router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ message: "Invalid contact." });
  next();
});
router.get("/users", getUsersForSidebar);
router.get("/:id", getMessages);
router.put("/:id/read", markRead);
router.post("/send/:id", sendMessage);

export default router;
