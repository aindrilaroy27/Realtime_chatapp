import GroupLogo from "../assets/group.png";

// Default anonymous avatar
const DEFAULT_AVATAR = "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";

// ✅ HELPER: Convert filename to full URL
export const getFullImageUrl = (imagePath) => {
  if (!imagePath) return DEFAULT_AVATAR;
  if (imagePath.startsWith("http") || imagePath.startsWith("data:")) {
    return imagePath; // Already a full URL
  }
  // It's a local filename, prepend backend URL
  return `${import.meta.env.VITE_BACKEND_URL}/uploads/${imagePath}`;
};

const getChatName = (chat, authUserId) => {
  if (!chat || !chat.users) return "Unknown User";

  if (!chat.isGroupChat || chat.chatName === "Messenger") {
    const otherUser = chat.users.find((user) => user?._id !== authUserId);
    return otherUser ? `${otherUser.firstName} ${otherUser.lastName}` : "Deleted User";
  }
  return chat.chatName;
};

export const getChatImage = (chat, authUserId) => {
  if (!chat || !chat.users) return GroupLogo;

  if (!chat.isGroupChat || chat.chatName === "Messenger") {
    const otherUser = chat.users.find((user) => user?._id !== authUserId);
    // ✅ Use the helper to fix the URL
    return getFullImageUrl(otherUser?.image);
  }
  return GroupLogo;
};

export default getChatName;