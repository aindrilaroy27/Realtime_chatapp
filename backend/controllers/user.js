const User = require("../models/user");
const fs = require("fs");
const path = require("path");

// 1. Get Authenticated User Profile
const getAuthUser = async (req, res) => {
  if (!req.user) return res.status(404).json({ message: "User Not Found" });
  res.status(200).json({ data: req.user });
};

// 2. Get All Users (for Search)
const getAllUsers = async (req, res) => {
  try {
    const allUsers = await User.find({ _id: { $ne: req.user._id } })
      .select("-password")
      .sort({ _id: -1 });
    res.status(200).send({ data: allUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Update User Profile
const updateUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, bio, removeImage } = req.body;
    const userId = req.user._id;
    
    let updateData = {};

    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (bio) updateData.bio = bio;

    // Handle Image Update
    if (req.file) {
      updateData.image = req.file.filename; 
    } 
    // Handle Image Removal
    else if (removeImage === "true") {
      updateData.image = "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true }).select("-password");

    res.status(200).json({ message: "Profile updated successfully", data: updatedUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Get Specific User by ID (For Overview Panel)
const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select("-password");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.status(200).json({ data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ ADMIN CONTROLLERS

const blockUser = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.body.userId, { isBlocked: true });
        res.status(200).json({ message: "User Blocked" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

const unblockUser = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.body.userId, { isBlocked: false });
        res.status(200).json({ message: "User Unblocked" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

const removeUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.body.userId);
        res.status(200).json({ message: "User Removed Permanently" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// Export ALL functions
module.exports = { 
    getAuthUser, 
    getAllUsers, 
    updateUserProfile, 
    getUserById,
    blockUser, 
    unblockUser, 
    removeUser 
};