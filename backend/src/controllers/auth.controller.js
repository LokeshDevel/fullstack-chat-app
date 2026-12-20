import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js";
import { validPhoto } from "../lib/photo.js";
import cloudinary from "../lib/cloudinary.js";

function profile({ _id, fullName, email, profilePic, createdAt }) {
  return { _id, fullName, email, profilePic, createdAt };
}

export const signup = async (req, res) => {
  const { fullName, email, password } = req.body || {};
  if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 80) {
    return res.status(400).json({ message: "Enter a name up to 80 characters." });
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "Use at least 6 characters for your password." });
  }

  try {
    const user = await User.create({
      fullName: fullName.trim(), email: email.trim(), password: await bcrypt.hash(password, 10),
    });
    generateToken(user._id, res);
    res.status(201).json(profile(user));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This email is already registered. Try signing in." });
    throw error;
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};
  const user = typeof email === "string" && await User.findOne({ email: email.trim() });
  if (!user || typeof password !== "string" || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ message: "Email or password is incorrect." });
  }
  generateToken(user._id, res);
  res.json(profile(user));
};

export const logout = (req, res) => {
  res.clearCookie("jwt");
  res.sendStatus(204);
};

export const updateProfile = async (req, res) => {
  const { profilePic, fullName } = req.body || {};
  const changes = {};
  if (fullName !== undefined) {
    if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 80) {
      return res.status(400).json({ message: "Enter a name up to 80 characters." });
    }
    changes.fullName = fullName.trim();
  }
  if (profilePic !== undefined) {
    if (!validPhoto(profilePic)) return res.status(400).json({ message: "Choose a supported image up to 10 MB." });
    changes.profilePic = (await cloudinary.uploader.upload(profilePic)).secure_url;
  }
  if (!Object.keys(changes).length) return res.status(400).json({ message: "No changes to save." });
  const updated = await User.findByIdAndUpdate(req.user._id, changes, { returnDocument: "after" });
  res.json(profile(updated));
};

export const checkAuth = (req, res) => res.json(profile(req.user));
