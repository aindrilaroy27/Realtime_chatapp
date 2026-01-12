const Status = require("./Status");
const path = require("path");
const fs = require("fs");

// GET all statuses
exports.getAllStatuses = async (req, res) => {
  try {
    const statuses = await Status.find()
      .populate("userId", "name avatar")
      .sort({ createdAt: -1 });
    res.json({ success: true, statuses });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// CREATE new status
exports.createStatus = async (req, res) => {
  try {
    const { userId, caption, bgColor } = req.body;

    let imagePath = "";
    if (req.file) {
      imagePath = `uploads/${req.file.filename}`;
    }

    const status = await Status.create({ userId, caption, bgColor, image: imagePath });

    res.json({ success: true, status });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// DELETE status
exports.deleteStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;

    const status = await Status.findById(id);
    if (!status) return res.json({ success: false, message: "Status not found" });

    if (status.userId.toString() !== userId)
      return res.json({ success: false, message: "Not allowed" });

    // Remove image from server
    if (status.image) {
      const filePath = path.join(__dirname, "../", status.image);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await status.deleteOne();
    res.json({ success: true, message: "Status deleted" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// RECORD viewer
exports.addViewer = async (req, res) => {
  try {
    const { statusId, viewerId } = req.body;

    const status = await Status.findById(statusId);
    if (!status) return res.json({ success: false, message: "Status not found" });

    // Only add if not already viewed
    if (!status.viewers.some((v) => v.userId.toString() === viewerId)) {
      status.viewers.push({ userId: viewerId, reacted: [] });
      await status.save();
    }

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// ADD emoji reaction
exports.addReaction = async (req, res) => {
  try {
    const { statusId, userId, emoji } = req.body;

    const status = await Status.findById(statusId);
    if (!status) return res.json({ success: false, message: "Status not found" });

    const viewer = status.viewers.find((v) => v.userId.toString() === userId);
    if (viewer) {
      viewer.reacted.push({ emoji });
    } else {
      status.viewers.push({ userId, reacted: [{ emoji }] });
    }

    await status.save();
    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};
