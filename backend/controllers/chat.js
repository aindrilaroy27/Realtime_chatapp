const Chat = require("../models/chat");
const User = require("../models/user");

// 1. Create or Fetch One-on-One Chat
const postChat = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    console.log("UserId param not sent with request");
    return res.sendStatus(400);
  }

  var isChat = await Chat.find({
    isGroupChat: false,
    $and: [
      { users: { $elemMatch: { $eq: req.user._id } } },
      { users: { $elemMatch: { $eq: userId } } },
    ],
  })
    .populate("users", "-password")
    .populate("latestMessage");

  isChat = await User.populate(isChat, {
    path: "latestMessage.sender",
    select: "name pic email",
  });

  if (isChat.length > 0) {
    res.send(isChat[0]);
  } else {
    var chatData = {
      chatName: "Messenger",
      isGroupChat: false,
      users: [req.user._id, userId],
    };

    try {
      const createdChat = await Chat.create(chatData);
      const FullChat = await Chat.findOne({ _id: createdChat._id }).populate(
        "users",
        "-password"
      );
      res.status(200).json(FullChat); // Changed from .send to .json for consistency
    } catch (error) {
      res.status(400);
      throw new Error(error.message);
    }
  }
};

// 2. Fetch All Chats for User
const getChat = async (req, res) => {
  try {
    Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
      .populate("users", "-password")
      .populate("groupAdmin", "-password")
      .populate("latestMessage")
      .sort({ updatedAt: -1 })
      .then(async (results) => {
        results = await User.populate(results, {
          path: "latestMessage.sender",
          select: "name pic email",
        });
        res.status(200).send({ data: results });
      });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
};

// 3. Create Group Chat
const createGroup = async (req, res) => {
  if (!req.body.users || !req.body.name) {
    return res.status(400).send({ message: "Please fill all the fields" });
  }

  var users = req.body.users;

  // ✅ FIX: Allow group with just 1 selected person (Total 2)
  if (users.length < 1) {
    return res
      .status(400)
      .send("More than 2 users are required to form a group chat");
  }

  // ✅ LOGIC: Automatically add the Creator (Admin) to the group
  users.push(req.user._id);

  try {
    const groupChat = await Chat.create({
      chatName: req.body.name,
      users: users,
      isGroupChat: true,
      groupAdmin: req.user._id,
    });

    const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
      .populate("users", "-password")
      .populate("groupAdmin", "-password");

    res.status(200).json({ data: fullGroupChat });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
};

// 4. Rename Group
const renameGroup = async (req, res) => {
  const { chatId, name } = req.body;

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { chatName: name },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  if (!updatedChat) {
    res.status(404);
    throw new Error("Chat Not Found");
  } else {
    res.json({ data: updatedChat });
  }
};

// 5. Add to Group
const addToGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const added = await Chat.findByIdAndUpdate(
    chatId,
    { $push: { users: userId } },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  if (!added) {
    res.status(404);
    throw new Error("Chat Not Found");
  } else {
    res.json({ data: added });
  }
};

// 6. Remove from Group
const removeFromGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const removed = await Chat.findByIdAndUpdate(
    chatId,
    { $pull: { users: userId } },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  if (!removed) {
    res.status(404);
    throw new Error("Chat Not Found");
  } else {
    res.json({ data: removed });
  }
};

// 7. Delete Group
const deleteGroup = async (req, res) => {
    try {
        const chatId = req.params.chatId;
        // Optional: Delete messages associated with chat
        // await Message.deleteMany({ chat: chatId });
        
        const deleted = await Chat.findByIdAndDelete(chatId);
        
        if (!deleted) {
            return res.status(404).json({ message: "Chat not found" });
        }
        
        return res.status(200).json({ message: "success" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// 8. Global Chat Access
const accessGlobalChat = async (req, res) => {
  try {
    let globalChat = await Chat.findOne({
      chatName: "Global Chat",
      isGroupChat: true,
    })
      .populate("users", "-password")
      .populate("groupAdmin", "-password")
      .populate({
        path: "latestMessage",
        populate: { path: "sender", select: "-password" },
      });

    if (!globalChat) {
      const chatData = {
        chatName: "Global Chat",
        isGroupChat: true,
        users: [req.user._id],
        groupAdmin: req.user._id,
      };
      const createdChat = await Chat.create(chatData);
      globalChat = await Chat.findOne({ _id: createdChat._id })
        .populate("users", "-password")
        .populate("groupAdmin", "-password");
    } else {
      const isUserInGroup = globalChat.users.some(
        (u) => u._id.toString() === req.user._id.toString()
      );

      if (!isUserInGroup) {
        globalChat.users.push(req.user._id);
        await globalChat.save();
        globalChat = await Chat.findOne({ _id: globalChat._id })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate({
                path: "latestMessage",
                populate: { path: "sender", select: "-password" },
            });
      }
    }

    res.status(200).json({ data: globalChat });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  postChat,
  getChat,
  createGroup,
  renameGroup,
  addToGroup,
  removeFromGroup,
  deleteGroup,
  accessGlobalChat,
};