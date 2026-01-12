import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setChatLoading,
  setGroupChatBox,
  setGroupChatId,
  setLoading,
  setUserSearchBox,
} from "../../redux/slices/conditionSlice";
import { MdOutlineClose } from "react-icons/md";
import { FaSearch } from "react-icons/fa";
import ChatShimmer from "../loading/ChatShimmer";
import { handleScrollEnd } from "../../utils/handleScrollTop";
import { toast } from "react-toastify";
import { addSelectedChat, addNewChat } from "../../redux/slices/myChatSlice"; 
import { SimpleDateAndTime } from "../../utils/formateDateTime";
import socket from "../../socket/socket";
import { getFullImageUrl } from "../../utils/getChatName";

const GroupChatBox = () => {
  const groupUser = useRef("");
  const dispatch = useDispatch();
  const isChatLoading = useSelector((store) => store?.condition?.isChatLoading);
  const authUserId = useSelector((store) => store?.auth?._id);
  const isUserSearchBox = useSelector((store) => store?.condition?.isUserSearchBox);
  
  const [isGroupName, setGroupName] = useState(""); 
  const [users, setUsers] = useState([]); 
  const [inputUserName, setInputUserName] = useState(""); 
  const [selectedUsers, setSelectedUsers] = useState([]); 
  const [isGroupUsers, setGroupUsers] = useState([]); 
  const [localLoading, setLocalLoading] = useState(false); // ✅ Local loading state for button

  useEffect(() => {
    const getAllUsers = () => {
      dispatch(setChatLoading(true));
      const token = localStorage.getItem("token");
      fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/users`, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      })
      .then((res) => res.json())
      .then((json) => {
        setUsers(json.data || []);
        setSelectedUsers(json.data || []);
        dispatch(setChatLoading(false));
      })
      .catch((err) => dispatch(setChatLoading(false)));
    };
    getAllUsers();
  }, []);

  useEffect(() => {
    setSelectedUsers(users.filter((user) => user.firstName.toLowerCase().includes(inputUserName?.toLowerCase())));
  }, [inputUserName, users]);

  useEffect(() => { handleScrollEnd(groupUser.current); }, [isGroupUsers]);

  const addGroupUser = (user) => {
    if (!isGroupUsers.find((u) => u._id === user._id)) setGroupUsers([...isGroupUsers, user]);
    else toast.warn(`"${user?.firstName}" already Added`);
  };

  const handleRemoveGroupUser = (id) => setGroupUsers(isGroupUsers.filter((u) => u._id !== id));

  // ✅ ROBUST CREATE HANDLER
  const handleCreateGroupChat = async () => {
    // 1. Validation
    if (isGroupUsers.length < 1) { 
      toast.warn("Please select at least 1 user");
      return;
    }
    if (!isGroupName.trim()) {
      toast.warn("Please enter group name");
      return;
    }

    // 2. Start Loading
    setLocalLoading(true); // Show loading on button
    const token = localStorage.getItem("token");
    
    try {
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/chat/group`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ name: isGroupName.trim(), users: isGroupUsers }),
        });
        
        const json = await res.json();

        if (json.data) {
            // ✅ Success!
            
            // 1. Update Redux (UI)
            dispatch(addNewChat(json.data));
            dispatch(addSelectedChat(json.data));
            dispatch(setGroupChatId(json?.data?._id));
            
            // 2. Switch to "My Chats" view if currently searching
            if (isUserSearchBox) {
                dispatch(setUserSearchBox());
            }

            // 3. Socket Notify
            socket.emit("chat created", json.data, authUserId);
            
            // 4. Show Success Message
            toast.success("Group Created Successfully! 🎉");

            // 5. Close Modal ONLY on success
            dispatch(setGroupChatBox());
        } else {
            // Server returned error (e.g. duplicate name)
            toast.error(json.message || "Failed to create group");
        }
    } catch (err) {
        console.error(err);
        toast.error("Network Error: Could not create group");
    } finally {
        setLocalLoading(false);
    }
  };

  // --- STYLES ---
  const styles = {
    overlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100vh", backgroundColor: "rgba(0, 0, 0, 0.7)", zIndex: 100, display: "flex", justifyContent: "center", alignItems: "center", backdropFilter: "blur(5px)" },
    modal: { width: "90%", maxWidth: "500px", backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "16px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", padding: "20px", position: "relative", animation: "fadeIn 0.3s ease-out" },
    header: { textAlign: "center", fontSize: "22px", fontWeight: "bold", color: "#f1f5f9", marginBottom: "20px", textDecoration: "underline", textUnderlineOffset: "8px", textDecorationColor: "#38bdf8" },
    closeBtn: { position: "absolute", top: "15px", right: "15px", cursor: "pointer", color: "#94a3b8", padding: "5px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.05)" },
    searchRow: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" },
    input: { width: "100%", padding: "10px 15px", borderRadius: "8px", border: "1px solid #475569", backgroundColor: "#0f172a", color: "white", outline: "none" },
    chipsContainer: { display: "flex", gap: "8px", paddingBottom: "10px", overflowX: "auto", marginBottom: "10px" },
    chip: { display: "flex", alignItems: "center", gap: "5px", padding: "5px 10px", backgroundColor: "#38bdf8", color: "#0f172a", borderRadius: "20px", fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap" },
    listContainer: { height: "250px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" },
    userItem: { display: "flex", alignItems: "center", gap: "10px", padding: "10px", borderRadius: "8px", backgroundColor: "#0f172a", border: "1px solid #334155", cursor: "pointer", transition: "background 0.2s" },
    avatar: { height: "40px", width: "40px", borderRadius: "50%", objectFit: "cover" },
    userInfo: { display: "flex", flexDirection: "column" },
    name: { fontSize: "14px", fontWeight: "600", color: "#e2e8f0", textTransform: "capitalize" },
    date: { fontSize: "11px", color: "#64748b" },
    footer: { marginTop: "20px", display: "flex", gap: "10px" },
    createBtn: { 
        flex: 1, padding: "12px", 
        backgroundColor: localLoading ? "#64748b" : "#38bdf8", // Grey if loading
        color: "#0f172a", border: "none", borderRadius: "8px", 
        fontWeight: "bold", cursor: localLoading ? "wait" : "pointer",
        transition: "background 0.2s"
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.header}>Create Group</h2>
        
        <div style={styles.closeBtn} onClick={() => dispatch(setGroupChatBox())}>
            <MdOutlineClose size={22} />
        </div>

        <div style={styles.searchRow}>
            <input style={styles.input} type="text" placeholder="Search Users..." onChange={(e) => setInputUserName(e.target.value)} />
            <FaSearch style={{color: "#94a3b8"}} />
        </div>

        <div style={styles.chipsContainer} ref={groupUser} className="scroll-style-x">
            {isGroupUsers?.map((user) => (
                <div key={user._id} style={styles.chip}>
                    <span>{user.firstName}</span>
                    <MdOutlineClose style={{cursor: "pointer"}} onClick={() => handleRemoveGroupUser(user._id)} />
                </div>
            ))}
        </div>

        <div style={styles.listContainer} className="custom-scrollbar">
            {selectedUsers.length === 0 && isChatLoading ? <ChatShimmer /> : (
                selectedUsers.length === 0 ? <div style={{textAlign:"center", color:"#64748b", marginTop:"20px"}}>No users found.</div> :
                selectedUsers.map((user) => (
                    <div 
                        key={user._id} 
                        style={styles.userItem} 
                        onClick={() => { addGroupUser(user); setInputUserName(""); }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#1e293b"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#0f172a"}
                    >
                        <img style={styles.avatar} src={getFullImageUrl(user.image)} alt="img" />
                        <div style={styles.userInfo}>
                            <span style={styles.name}>{user.firstName} {user.lastName}</span>
                            <span style={styles.date}>Joined: {SimpleDateAndTime(user.createdAt)}</span>
                        </div>
                    </div>
                ))
            )}
        </div>

        <div style={styles.footer}>
            <input 
                style={styles.input} 
                type="text" 
                placeholder="Group Name" 
                value={isGroupName} // Bound value
                onChange={(e) => setGroupName(e.target.value)} 
            />
            <button 
                style={styles.createBtn} 
                onClick={handleCreateGroupChat}
                disabled={localLoading}
            >
                {localLoading ? "Creating..." : "Create"}
            </button>
        </div>

      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
    </div>
  );
};

export default GroupChatBox;