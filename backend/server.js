require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const http = require("http");

const app = express();
const server = http.createServer(app); 

// ------------------ CORS ------------------
const corsOptions = {
    origin: process.env.FRONTEND_URL, 
    methods: ["GET", "POST", "DELETE", "PUT"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 9000;

// ------------------ ROUTES ------------------
const authRouter = require("./routes/auth");
const userRouter = require("./routes/user");
const chatRouter = require("./routes/chat");
const messageRouter = require("./routes/message");
const statusRouter = require("./routes/status");

// ------------------ DATABASE ------------------
mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log(" ✅  Database connection established"))
    .catch((err) => console.error(" ❌  MongoDB Error:", err));

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Chat & Status App!",
        frontend_url: process.env.FRONTEND_URL,
    });
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/chat", chatRouter);
app.use("/api/message", messageRouter);
app.use("/api/status", statusRouter);

app.use("/uploads", express.static(path.join(__dirname, "uploads"))); 

app.all("*", (req, res) => {
    res.status(404).json({ error: "Invalid Route" });
});

app.use((err, req, res, next) => {
    console.error(" ❌  Server Error:", err);
    const status = err.status || 500;
    const errorMessage = err.message || "Something went wrong!";
    res.status(status).json({ message: errorMessage });
});

server.listen(PORT, () => {
    console.log(` ✅  Server listening on ${PORT}`);
});

// ------------------ SOCKET.IO ------------------
const { Server } = require("socket.io");
const io = new Server(server, {
    pingTimeout: 60000,
    transports: ["websocket"],
    cors: corsOptions,
});

io.on("connection", (socket) => {
    console.log(" ✅  Connected to socket.io:", socket.id);
    let currentRoom = null;

    // 1. Setup User Room
    socket.on("setup", (userId) => {
        if (!userId) return;
        // ✅ FIX: Force String ID to ensure exact match
        const roomID = String(userId); 
        socket.join(roomID);
        socket.emit("connected");
        console.log(" 👤  User Joined Room:", roomID);
    });

    // 2. Join Specific Chat
    socket.on("join chat", (room) => {
        if (!room) return;
        if (currentRoom) socket.leave(currentRoom);
        socket.join(room);
        currentRoom = room;
        console.log(` 💬  Joined Chat Room: ${room}`);
    });

    // 3. Handle New Message
    socket.on("new message", (newMessage) => {
        if (!newMessage || !newMessage.chat || !newMessage.chat.users) {
            return console.log("❌ Socket: Invalid message data");
        }

        const chat = newMessage.chat;
        const senderId = String(newMessage.sender._id);

        chat.users.forEach((user) => {
            const userId = String(user._id);
            
            // Don't send to sender
            if (userId === senderId) return;

            // ✅ FIX: Send to the user's specific room (String ID)
            socket.in(userId).emit("message received", newMessage);
        });
    });

    // 4. Typing Indicators
    socket.on("typing", (room) => socket.in(room).emit("typing"));
    socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

    // 5. Chat Management Events
    socket.on("clear chat", (chatId) => socket.in(chatId).emit("clear chat", chatId));

    socket.on("delete chat", (chat, authUserId) => {
        if (!chat || !chat.users) return;
        chat.users.forEach((user) => {
            if (String(user._id) !== String(authUserId)) {
                socket.in(String(user._id)).emit("delete chat", chat._id);
            }
        });
    });

    socket.on("chat created", (chat, authUserId) => {
        if (!chat || !chat.users) return;
        chat.users.forEach((user) => {
            if (String(user._id) !== String(authUserId)) {
                socket.in(String(user._id)).emit("chat created", chat);
            }
        });
    });

    socket.on("disconnect", () => {
        console.log(" ❌  User disconnected:", socket.id);
    });
});