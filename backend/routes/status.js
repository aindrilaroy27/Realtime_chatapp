const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploads");
const Status = require("../models/Status");
const fs = require("fs");
const path = require("path");
const { authorization } = require("../middlewares/authorization");
const wrapAsync = require("../middlewares/wrapAsync");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

/* CREATE STATUS */
router.post("/create", authorization, upload.single("image"), wrapAsync(async (req, res) => {
    const { caption, bgColor } = req.body;
    const userId = req.user._id;
    
    if (!userId) return res.status(401).json({ success: false, message: "User not authenticated" });
    
    const imagePath = req.file ? req.file.filename : null;
    
    if (!caption && !imagePath) 
        return res.status(400).json({ success: false, message: "Status cannot be empty" });

    const newStatus = await Status.create({
        userId,
        caption,
        bgColor,
        image: imagePath,
    });
    res.json({ success: true, status: newStatus });
}));

/* GET ALL STATUS (Fixed Visibility Bug) */
router.get("/all", authorization, wrapAsync(async (req, res) => {
    const statuses = await Status.find()
        .populate("userId", "firstName image")
        .sort({ createdAt: -1 });

    const formattedStatuses = statuses.map((status) => ({
        _id: status._id,
        // ✅ FIX: Convert ObjectId to String to ensure frontend comparison works
        userId: status.userId ? status.userId._id.toString() : null,
        userName: status.userId ? status.userId.firstName : "Unknown",
        userImage: status.userId ? status.userId.image : null,
        caption: status.caption || null,
        bgColor: status.bgColor || "#ffffff",
        image: status.image || null,
        createdAt: status.createdAt,
    }));
    res.json({ success: true, statuses: formattedStatuses });
}));

/* DELETE STATUS (Fixed Security) */
router.delete("/delete/:id", authorization, wrapAsync(async (req, res) => {
    const status = await Status.findById(req.params.id);

    if (!status) return res.status(404).json({ success: false, message: "Status not found" });

    // ✅ SECURITY FIX: Ensure only the owner can delete
    // req.user._id comes from the authorization token
    if (status.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: "You are not authorized to delete this status" });
    }

    // Delete image/video file from server
    if (status.image) {
        const filePath = path.join(uploadDir, status.image);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await Status.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Status deleted successfully" });
}));

module.exports = router;