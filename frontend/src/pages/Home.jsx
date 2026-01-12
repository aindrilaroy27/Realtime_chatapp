import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import UserSearch from "../components/chatComponents/UserSearch";
import MyChat from "../components/chatComponents/MyChat";
import MessageBox from "../components/messageComponents/MessageBox";
import ChatNotSelected from "../components/chatComponents/ChatNotSelected";
import {
  setChatDetailsBox,
  setSocketConnected,
  setUserSearchBox,
  setGroupChatBox, // ✅ Import this to open Group Create modal
} from "../redux/slices/conditionSlice";
import socket from "../socket/socket";
import { addAllMessages, addNewMessage } from "../redux/slices/messageSlice";
import {
  addNewChat,
  addNewMessageRecieved,
  deleteSelectedChat,
} from "../redux/slices/myChatSlice";
import { toast } from "react-toastify";
import { receivedSound } from "../utils/notificationSound";
import { FaSearch, FaArrowLeft } from "react-icons/fa"; 
import { MdGroupAdd } from "react-icons/md"; // ✅ Import Group Icon

let selectedChatCompare;

const Home = () => {
  const selectedChat = useSelector((store) => store?.myChat?.selectedChat);
  const dispatch = useDispatch();
  const isUserSearchBox = useSelector((store) => store?.condition?.isUserSearchBox);
  const authUserId = useSelector((store) => store?.auth?._id);

  // --- Socket Logic ---
  useEffect(() => { if (!authUserId) return; socket.emit("setup", authUserId); socket.on("connected", () => dispatch(setSocketConnected(true))); }, [authUserId]);
  useEffect(() => { selectedChatCompare = selectedChat; const messageHandler = (newMessageReceived) => { if (selectedChatCompare && selectedChatCompare._id === newMessageReceived.chat._id) { dispatch(addNewMessage(newMessageReceived)); } else { receivedSound(); dispatch(addNewMessageRecieved(newMessageReceived)); } }; socket.on("message received", messageHandler); return () => socket.off("message received", messageHandler); });
  useEffect(() => { const clearChatHandler = (chatId) => { if (chatId === selectedChat?._id) { dispatch(addAllMessages([])); toast.success("Cleared all messages"); } }; socket.on("clear chat", clearChatHandler); return () => socket.off("clear chat", clearChatHandler); });
  useEffect(() => { const deleteChatHandler = (chatId) => { dispatch(setChatDetailsBox(false)); if (selectedChat && chatId === selectedChat._id) { dispatch(addAllMessages([])); } dispatch(deleteSelectedChat(chatId)); toast.success("Chat deleted successfully"); }; socket.on("delete chat", deleteChatHandler); return () => socket.off("delete chat", deleteChatHandler); });
  useEffect(() => { const chatCreatedHandler = (chat) => { dispatch(addNewChat(chat)); toast.success("Created & Selected chat"); }; socket.on("chat created", chatCreatedHandler); return () => socket.off("chat created", chatCreatedHandler); });

  // --- MODERN GLASS STYLES ---
  const styles = {
    mainWrapper: {
      display: "flex",
      justifyContent: "center",
      width: "100%",
      marginTop: "80px", 
      backgroundColor: "#423737ff", 
    },
    glassCard: {
      display: "flex",
      width: "100%",
      maxWidth: "1600px",
      height: "calc(100vh - 130px)", 
      backgroundColor: "#1a243bff", // Dark Slate
      border: "1px solid #1e293b",
      borderRadius: "16px",
      boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
      overflow: "hidden",
    },
    leftPanel: {
      width: "350px",
      minWidth: "300px",
      height: "100%",
      background: "linear-gradient(130deg, #473f63ff 0%, #e6a9d8ff 100%", 
      borderRight: "1px solid #1f2937",
      display: selectedChat ? "none" : "flex",
      flexDirection: "column",
    },
    searchContainer: {
      height: "65px",
      backgroundColor: "#4b7e73ff",
      borderBottom: "1px solid #374151",
      display: "flex",
      alignItems: "center",
      padding: "0 15px",
      gap: "10px", // Space between elements
    },
    searchInputWrapper: {
      flex: 1, // Takes up remaining space
      backgroundColor: "#cfd3ddff",
      borderRadius: "8px",
      height: "38px",
      display: "flex",
      alignItems: "center",
      padding: "0 12px",
      border: "1px solid #292e36ff",
      cursor: "pointer",
    },
    rightPanel: {
      flex: 1,
      height: "100%",
      background: "linear-gradient(180deg, #5da1daff 0%, #c46f9aff 100%)", 
      display: !selectedChat ? "none" : "flex",
      flexDirection: "column", 
      position: "relative",
    },
    chatFlexContainer: {
      display: "flex",
      flexDirection: "column",
      height: "100%",
      width: "100%",
    }
  };

  if (window.innerWidth >= 768) {
      styles.leftPanel.display = "flex";
      styles.rightPanel.display = "flex";
  }

  return (
    <div style={styles.mainWrapper}>
      <div style={styles.glassCard}>
        
        {/* Left Panel */}
        <div style={styles.leftPanel}>
          
          {/* ✅ SEARCH BAR + GROUP BUTTON */}
          <div style={styles.searchContainer}>
             
             {/* 1. Search Icon / Back Arrow */}
             {isUserSearchBox ? (
                <div onClick={() => dispatch(setUserSearchBox())} style={{cursor: "pointer", color: "#60a5fa", fontSize: "18px"}}>
                  <FaArrowLeft />
                </div>
             ) : (
                <div style={{color: "#9ca3af", fontSize: "18px"}}>
                  <FaSearch />
                </div>
             )}
             
             {/* 2. Search Input */}
             <div onClick={() => dispatch(setUserSearchBox())} style={styles.searchInputWrapper}>
                <span style={{color: "#9ca3af", fontSize: "14px"}}>
                  {isUserSearchBox ? "Search users..." : "Search or start new chat"}
                </span>
             </div>

             {/* ✅ 3. NEW GROUP BUTTON (Right side of search bar) */}
             <div 
               title="Create New Group"
               onClick={() => dispatch(setGroupChatBox())} 
               style={{cursor: "pointer", color: "#ff8d0bff", fontSize: "22px", padding: "5px", borderRadius: "50%", transition: "0.2s"}}
               onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#ceec23ff"}
               onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
             >
                <MdGroupAdd />
             </div>

          </div>

          <div style={{flex: 1, overflowY: "auto"}} className="custom-scrollbar">
             {isUserSearchBox ? <UserSearch /> : <MyChat />}
          </div>
        </div>

        {/* Right Panel */}
        <div style={styles.rightPanel}>
          {selectedChat ? (
            <div style={styles.chatFlexContainer}>
               <MessageBox chatId={selectedChat?._id} />
            </div>
          ) : (
            <ChatNotSelected />
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;