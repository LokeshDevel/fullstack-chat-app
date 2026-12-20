import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async (req, res, next) => {
  let session;
  try {
    session = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Please sign in again." });
  }
  const user = await User.findById(session.userId).select("-password");
  if (!user) return res.status(401).json({ message: "Please sign in again." });
  req.user = user;
  next();
};
