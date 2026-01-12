const mongoose = require("mongoose");

const statusSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        caption: { type: String, default: "" },
        image: { type: String, default: "" }, // Stores image/video file path
        bgColor: { type: String, default: "#ff6b6b" },
        // NEW FIELD: Used by MongoDB's TTL index to auto-delete after 24 hours (86400000ms)
        expireAt: {
            type: Date,
            default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), 
        },
        viewers: [
            {
                userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
                reacted: [{ emoji: String }],
            },
        ],
    },
    { timestamps: true }
);

// **TTL INDEX**: Tells MongoDB to automatically delete the document 0 seconds after the `expireAt` date is reached.
statusSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

const Status = mongoose.model("Status", statusSchema);

module.exports = Status;