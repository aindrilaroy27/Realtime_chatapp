const Chat = require("../models/chat");
const Message = require("../models/message");
const User = require("../models/user"); // Ensure User model is required if needed

const createMessage = async (req, res) => {
  // ✅ Data comes from req.body (text) and req.file (image)
  const { message, chatId } = req.body;
  
  // ✅ Check if a file was uploaded
  let imagePath = "";
  if (req.file) {
    imagePath = req.file.filename;
  }

  if (!message && !imagePath) {
    return res.status(400).json({ message: "Message or Image is required" });
  }

  try {
    const newMessage = await Message.create({
      sender: req.user._id,
      message: message || "", // Allow empty text if image is present
      image: imagePath,       // Save the filename
      chat: chatId,
    });

    // Update latest message in chat
    await Chat.findByIdAndUpdate(chatId, {
      latestMessage: newMessage._id,
    });

    // Populate sender and chat details
    const fullMessage = await Message.findById(newMessage._id)
      .populate("sender", "-password")
      .populate({
        path: "chat",
        populate: { path: "users groupAdmin", select: "-password" },
      });

    return res.status(201).json({ data: fullMessage });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const allMessage = async (req, res) => {
  try {
    const chatId = req.params.chatId;
    const messages = await Message.find({ chat: chatId })
      .populate("sender", "-password")
      .populate("chat");
    return res.status(200).json({ data: messages });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const clearChat = async (req, res) => {
  try {
    const chatId = req.params.chatId;
    await Message.deleteMany({ chat: chatId });
    return res.status(200).json({ message: "success" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

module.exports = { createMessage, allMessage, clearChat };