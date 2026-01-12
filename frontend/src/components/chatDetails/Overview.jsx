import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import getChatName, { getChatImage } from "../../utils/getChatName";
import { SimpleDateAndTime } from "../../utils/formateDateTime";
import { CiCircleInfo } from "react-icons/ci";
import { toast } from "react-toastify";
import { RxUpdate } from "react-icons/rx";
import { addSelectedChat } from "../../redux/slices/myChatSlice";
import { setLoading } from "../../redux/slices/conditionSlice";

const Overview = () => {
  const dispatch = useDispatch();
  const authUserId = useSelector((store) => store?.auth?._id);
  const selectedChat = useSelector((store) => store?.myChat?.selectedChat);
  const token = localStorage.getItem("token");

  const [changeNameBox, setChangeNameBox] = useState(false);
  const [changeName, setChangeName] = useState(selectedChat?.chatName);
  
  // ✅ STATE for storing the latest fetched user data
  const [latestUser, setLatestUser] = useState(null);

  // 1. Identify the "Other User" ID from the chat object
  const otherUserId = !selectedChat?.isGroupChat 
    ? selectedChat?.users?.find((u) => u._id !== authUserId)?._id 
    : null;

  // 2. Fetch Latest Data when component mounts or chat changes
  useEffect(() => {
    if (otherUserId && token) {
        const fetchLatestUser = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/${otherUserId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const json = await res.json();
                if (json.data) {
                    setLatestUser(json.data);
                }
            } catch (err) {
                console.error("Failed to fetch user details", err);
            }
        };
        fetchLatestUser();
    } else {
        setLatestUser(null); // Reset if group chat
    }
  }, [otherUserId, token, selectedChat]);


  // Helpers
  const getDisplayBio = () => {
    if (selectedChat?.isGroupChat) return "Group Chat";
    // Prefer latest fetched data, fallback to chat object data, then default
    return latestUser?.bio || selectedChat?.users?.find((u) => u._id !== authUserId)?.bio || "Hey there! I am using ChatConnect.";
  };

  const getDisplayEmail = () => {
    if (selectedChat?.isGroupChat) return `${selectedChat.users.length} members`;
    return latestUser?.email || selectedChat?.users?.find((u) => u._id !== authUserId)?.email;
  };

  const getDisplayImage = () => {
      // Logic: If fetching latest user, use that. Else use generic helper.
      if (latestUser && !selectedChat.isGroupChat) {
          const img = latestUser.image;
          if (!img || img.includes("anonymous-avatar")) return "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";
          if (img.startsWith("http")) return img;
          return `${import.meta.env.VITE_BACKEND_URL}/uploads/${img}`;
      }
      return getChatImage(selectedChat, authUserId);
  }

  // --- Handlers (Rename Group) ---
  const handleShowNameChange = () => {
    if (authUserId === selectedChat?.groupAdmin?._id) {
      setChangeNameBox(!changeNameBox);
      setChangeName(selectedChat?.chatName);
    } else {
      toast.warn("You're not admin");
    }
  };

  const handleChangeName = () => {
    setChangeNameBox(false);
    if (selectedChat?.chatName === changeName.trim()) return;
    dispatch(setLoading(true));
    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/chat/rename`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: changeName.trim(), chatId: selectedChat?._id }),
    })
      .then((res) => res.json())
      .then((json) => {
        dispatch(addSelectedChat(json?.data));
        dispatch(setLoading(false));
        toast.success("Group name changed");
      })
      .catch((err) => { dispatch(setLoading(false)); });
  };

  // --- STYLES (Glass Theme) ---
  const styles = {
    container: { display: "flex", flexDirection: "column", gap: "15px", padding: "20px", color: "#e2e8f0" },
    header: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "15px" },
    img: { height: "80px", width: "80px", borderRadius: "50%", objectFit: "cover", border: "2px solid #3b82f6" },
    title: { fontSize: "20px", fontWeight: "bold", textAlign: "center", display: "flex", alignItems: "center", gap: "8px" },
    bioSection: { backgroundColor: "rgba(255,255,255,0.05)", padding: "15px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)" },
    label: { fontSize: "12px", color: "#94a3b8", marginBottom: "4px", fontWeight: "600", textTransform: "uppercase" },
    text: { fontSize: "15px", color: "#f1f5f9", wordBreak: "break-word" },
    input: { width: "100%", border: "1px solid #475569", padding: "6px 12px", borderRadius: "6px", backgroundColor: "#1e293b", color: "white", outline: "none" }
  };

  return (
    <div style={styles.container} className="scroll-style">
      
      {/* 1. Header */}
      <div style={styles.header}>
        <img src={getDisplayImage()} alt="" style={styles.img} />
        <div style={styles.title}>
          {/* Use Latest Name if 1on1, or ChatName if Group */}
          <h1>{!selectedChat.isGroupChat && latestUser ? `${latestUser.firstName} ${latestUser.lastName}` : getChatName(selectedChat, authUserId)}</h1>
          
          {selectedChat?.isGroupChat && (
            <CiCircleInfo fontSize={18} title="Rename" style={{ cursor: "pointer", color: "#38bdf8" }} onClick={handleShowNameChange} />
          )}
        </div>
      </div>

      {changeNameBox && (
        <div style={styles.bioSection}>
          <p style={styles.label}>Rename Group</p>
          <div style={{ display: "flex", gap: "8px" }}>
            <input type="text" style={styles.input} value={changeName} onChange={(e) => setChangeName(e.target.value)} />
            <div title="Save" style={{ padding: "8px", backgroundColor: "#3b82f6", borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center" }} onClick={handleChangeName}>
              <RxUpdate fontSize={18} color="white" />
            </div>
          </div>
        </div>
      )}

      <div style={{minHeight: "1px", width: "100%", backgroundColor: "#334155"}}></div>

      {/* ✅ 2. ABOUT / BIO SECTION */}
      {!selectedChat?.isGroupChat && (
          <div style={styles.bioSection}>
            <h1 style={styles.label}>About</h1>
            <h2 style={{...styles.text, fontStyle: "italic"}}>
              {getDisplayBio()}
            </h2>
          </div>
      )}

      {/* 3. EMAIL */}
      <div style={styles.bioSection}>
        <h1 style={styles.label}>{selectedChat?.isGroupChat ? "Members Info" : "Email"}</h1>
        <h2 style={styles.text}>{getDisplayEmail()}</h2>
      </div>

      {/* 4. META DATA */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
        <div>
            <h1 style={styles.label}>Created</h1>
            <h2 style={{ ...styles.text, opacity: 0.7 }}>{SimpleDateAndTime(selectedChat?.createdAt)}</h2>
        </div>
      </div>

    </div>
  );
};

export default Overview;