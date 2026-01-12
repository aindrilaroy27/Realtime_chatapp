import React, { useEffect } from "react";
import { addMyChat, addSelectedChat } from "../../redux/slices/myChatSlice";
import { useDispatch, useSelector } from "react-redux";
import { setChatLoading } from "../../redux/slices/conditionSlice";
import ChatShimmer from "../loading/ChatShimmer";
import getChatName, { getChatImage } from "../../utils/getChatName";
import { VscCheckAll } from "react-icons/vsc";
import { SimpleTime } from "../../utils/formateDateTime";
import { useNavigate } from "react-router-dom";

const MyChat = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const myChat = useSelector((store) => store.myChat.chat);
  const authUserId = useSelector((store) => store?.auth?._id);
  const selectedChat = useSelector((store) => store?.myChat?.selectedChat);
  const isChatLoading = useSelector((store) => store?.condition?.isChatLoading);
  const newMessageId = useSelector((store) => store?.message?.newMessageId);

  useEffect(() => {
    const getMyChat = () => {
      // ✅ Only fetch if list is empty or a NEW message arrived
      // We removed 'isGroupChatId' so it doesn't refetch on group creation
      // because GroupChatBox already added it locally.
      
      const token = localStorage.getItem("token");
      if (!token) { navigate("/signin"); return; }

      // Optional: don't show loading if we already have chats
      if (myChat.length === 0) dispatch(setChatLoading(true));

      fetch(`${import.meta.env.VITE_BACKEND_URL}/api/chat`, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      })
        .then((res) => {
            if (res.status === 401) { 
                localStorage.removeItem("token"); 
                localStorage.removeItem("user"); 
                navigate("/signin"); 
                throw new Error("Session expired"); 
            }
            return res.json();
        })
        .then((json) => { 
            if (json?.data) dispatch(addMyChat(json.data)); 
            dispatch(setChatLoading(false)); 
        })
        .catch((err) => { 
            console.log(err); 
            dispatch(setChatLoading(false)); 
        });
    };
    
    // Only run on mount or new message
    getMyChat();
    
  }, [newMessageId]); 

  // --- STYLES ---
  const styles = {
      chatItem: { width: "100%", height: "70px", display: "flex", alignItems: "center", padding: "10px 15px", gap: "15px", cursor: "pointer", borderBottom: "1px solid #1f2937" },
      selectedChat: { backgroundColor: "#4c5a6eff", borderLeft: "4px solid #38bdf8" },
      unselectedChat: { backgroundColor: "transparent", borderLeft: "4px solid transparent" },
      avatar: { height: "45px", width: "45px", borderRadius: "50%", objectFit: "cover", border: "1px solid #374151" },
      info: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden" }
  };

  return (
    <div style={{flex: 1, overflowY: "auto"}}>
      {myChat.length === 0 && isChatLoading ? <ChatShimmer /> : (
        <>
          {myChat?.length === 0 && <div style={{padding:"20px", textAlign:"center", color:"#6b7280"}}>Start a new conversation.</div>}
          {myChat?.map((chat) => (
              <div
                key={chat?._id}
                style={{...styles.chatItem, ...(selectedChat?._id === chat?._id ? styles.selectedChat : styles.unselectedChat)}}
                onClick={() => dispatch(addSelectedChat(chat))}
              >
                <img style={styles.avatar} src={getChatImage(chat, authUserId)} alt="img" />
                <div style={styles.info}>
                  <div style={{display:"flex", justifyContent:"space-between", marginBottom:"2px"}}>
                    <span style={{fontWeight:"600", color:"#e2e8f0", fontSize:"14px", textTransform:"capitalize"}}>{getChatName(chat, authUserId)}</span>
                    <span style={{fontSize:"11px", color:"#9ca3af"}}>{chat?.latestMessage && SimpleTime(chat?.latestMessage?.createdAt)}</span>
                  </div>
                  <div style={{fontSize:"13px", color:"#94a3b8", display:"flex", alignItems:"center", gap:"4px"}}>
                    {chat?.latestMessage ? (
                      <>
                        {chat?.latestMessage?.sender?._id === authUserId && <VscCheckAll color="#38bdf8" />}
                        <span style={{whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{chat?.latestMessage?.image ? "📷 Photo" : chat?.latestMessage?.message}</span>
                      </>
                    ) : <span>New Group</span>}
                  </div>
                </div>
              </div>
            ))}
        </>
      )}
    </div>
  );
};
export default MyChat;