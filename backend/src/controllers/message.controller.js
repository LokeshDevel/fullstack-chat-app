import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import cloudinary from "../lib/cloudinary.js";
import { validPhoto } from "../lib/photo.js";
import { io } from "../lib/socket.js";

export const getUsersForSidebar = async (req, res) => {
  const me = req.user._id;
  const [users, summaries] = await Promise.all([
    User.find({ _id: { $ne: me } }).select("fullName profilePic").sort({ fullName: 1 }).lean(),
    Message.aggregate([
      { $match: { $or: [{ senderId: me }, { receiverId: me }] } },
      { $sort: { createdAt: -1, _id: -1 } },
      { $group: {
        _id: { $cond: [{ $eq: ["$senderId", me] }, "$receiverId", "$senderId"] },
        lastMessage: { $first: {
          _id: "$_id", senderId: "$senderId", createdAt: "$createdAt",
          text: { $substrCP: [{ $ifNull: ["$text", ""] }, 0, 120] },
        } },
        unread: { $sum: { $cond: [{ $and: [
          { $eq: ["$receiverId", me] }, { $eq: ["$unread", true] },
        ] }, 1, 0] } },
      } },
    ]),
  ]);
  const byId = new Map(summaries.map(item => [String(item._id), item]));
  const contacts = users.map(user => ({ ...user, ...byId.get(String(user._id)) }));
  contacts.sort((a, b) => (b.lastMessage?.createdAt ?? 0) - (a.lastMessage?.createdAt ?? 0));
  res.json(contacts);
};

export const getMessages = async (req, res) => {
  const peer = req.params.id;
  const me = req.user._id;
  const messages = await Message.find({
    $or: [
      { senderId: me, receiverId: peer },
      { senderId: peer, receiverId: me },
    ],
  }).sort({ createdAt: 1, _id: 1 });
  res.json(messages);
};

export const markRead = async (req, res) => {
  await Message.updateMany(
    { senderId: req.params.id, receiverId: req.user._id, unread: true },
    { $set: { unread: false } }
  );
  res.sendStatus(204);
};

export const sendMessage = async (req, res) => {
  const { text = "", image } = req.body || {};
  const receiverId = req.params.id;
  const senderId = req.user._id;
  if (typeof text !== "string" || text.length > 5000 || (!text.trim() && !image)) {
    return res.status(400).json({ message: "Add a photo or a message up to 5,000 characters." });
  }
  if (image && !validPhoto(image)) {
    return res.status(400).json({ message: "Choose a supported image up to 10 MB." });
  }
  if (String(senderId) === receiverId || !(await User.exists({ _id: receiverId }))) {
    return res.status(404).json({ message: "This contact is unavailable." });
  }

  const photo = image ? await cloudinary.uploader.upload(image) : null;
  const message = await Message.create({
    senderId, receiverId, text: text.trim(), image: photo?.secure_url, unread: true,
  });
  io.to(receiverId).to(String(senderId)).emit("newMessage", message);
  res.status(201).json(message);
};
