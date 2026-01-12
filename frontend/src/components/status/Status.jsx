import { useEffect, useState } from "react";
import { BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Status() {
  const navigate = useNavigate();
  const [statusList, setStatusList] = useState([]);
  const [myStatus, setMyStatus] = useState([]);

  // --- STYLES (Defined at top to avoid errors) ---
  const styles = {
    container: {
      minHeight: "100vh",
      padding: 20,
      fontFamily: "Arial, sans-serif",
      background: "linear-gradient(130deg, #4fa3bdff, #1e3c6d1c)",
      display: "flex",
      justifyContent: "center",
    },
    card: {
      width: "100%",
      maxWidth: "500px",
      backgroundColor: "rgba(97, 163, 158, 0.9)",
      borderRadius: "1rem",
      padding: "1.5rem",
      boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
      border: "1px solid #334155",
      color: "white",
    },
    header: { display: "flex", alignItems: "center", marginBottom: 20 },
    backBtn: {
      background: "transparent",
      border: "1px solid #8a4ba7ff",
      color: "white",
      fontSize: 20,
      cursor: "pointer",
      padding: "5px 12px",
      borderRadius: "8px",
      marginRight: 15,
    },
    title: { fontSize: 22, fontWeight: "bold", margin: 0 },
    statusItem: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: 12,
      borderRadius: "12px",
      marginBottom: 10,
      backgroundColor: "#3d505cff",
      cursor: "pointer",
      position: "relative",
      transition: "background 0.2s",
    },
    avatarWrapper: (active) => ({
      width: 58,
      height: 58,
      borderRadius: "50%",
      padding: 2,
      background: active
        ? "linear-gradient(45deg, #10b981, #3b82f6)"
        : "#64748b",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }),
    avatar: { 
        width: 54, 
        height: 54, 
        borderRadius: "50%", 
        objectFit: "cover",
        backgroundColor: "#1e293b" 
    },
    name: { margin: 0, fontWeight: "bold", fontSize: 16, color: "#f1f5f9" },
    caption: { margin: 0, color: "#dde2ebff", fontSize: 16 },
    deleteBtn: {
      position: "absolute",
      right: 10,
      top: "50%",
      transform: "translateY(-50%)",
      background: "#d6c7c7ff",
      color: "white",
      border: "none",
      padding: "6px 12px",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: 12,
    },
    sectionTitle: {
        fontSize: 14, 
        fontWeight: "bold", 
        color: "#ecececff", 
        marginBottom: 10, 
        marginTop: 20
    }
  };

  // --- SAFE USER EXTRACTION ---
  const getSafeUserId = () => {
    try {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        if (!storedUser) return null;
        return storedUser?.data?._id || storedUser?._id; 
    } catch (e) {
        return null;
    }
  };

  const currentUserId = getSafeUserId();

  useEffect(() => {
    if (!currentUserId) {
        // Redirect to login if user data is missing/corrupt
        navigate("/signin");
        return;
    }
    loadStatus();
  }, [currentUserId]);

  async function loadStatus() {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch(`${BASE_URL}/api/status/all`, {
         headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (!data.success || !Array.isArray(data.statuses)) {
        setMyStatus([]);
        setStatusList([]);
        return;
      }

      const statuses = data.statuses;
      const myIdString = String(currentUserId);

      // Filter Logic
      setMyStatus(statuses.filter((s) => {
          const sUserId = s.userId && typeof s.userId === 'object' ? s.userId._id : s.userId;
          return String(sUserId) === myIdString;
      }));

      setStatusList(statuses.filter((s) => {
          const sUserId = s.userId && typeof s.userId === 'object' ? s.userId._id : s.userId;
          return String(sUserId) !== myIdString;
      }));

    } catch (err) {
      console.error("Failed to load status:", err);
      setMyStatus([]);
      setStatusList([]);
    }
  }

  function openStatus(list, index) {
    localStorage.setItem("statusList", JSON.stringify(list));
    localStorage.setItem("statusIndex", index);
    navigate("/status-view");
  }

  async function deleteStatus(id) {
    if (!window.confirm("Delete this status?")) return;
    const token = localStorage.getItem("token"); 

    try {
      const res = await fetch(`${BASE_URL}/api/status/delete/${id}`, {
        method: "DELETE",
        headers: { 
            Authorization: `Bearer ${token}` 
        },
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Deleted ✅");
        loadStatus();
      } else toast.error(data.message || "Failed to delete");
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  }

  // --- Helper to Render Thumbnail ---
  const renderThumbnail = (status) => {
    // 1. Image Thumbnail
    if (status.image && !status.image.endsWith(".mp4") && !status.image.endsWith(".webm")) {
       return (
         <img
           src={`${BASE_URL}/uploads/${status.image}`}
           style={styles.avatar}
           alt="status"
         />
       );
    }
    // 2. Video Thumbnail (Muted)
    if (status.image && (status.image.endsWith(".mp4") || status.image.endsWith(".webm"))) {
        return (
          <video 
            src={`${BASE_URL}/uploads/${status.image}`}
            style={styles.avatar}
            muted
          />
        );
    }
    // 3. Text Only Thumbnail
    return (
        <div style={{
            ...styles.avatar, 
            backgroundColor: status.bgColor || "#000", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            fontSize: "10px",
            color: "white",
            textAlign: "center",
            overflow: "hidden"
        }}>
            {status.caption?.slice(0, 10)}...
        </div>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate("/")}>
            ←
          </button>
          <h2 style={styles.title}>Status Updates</h2>
        </div>

        {/* --- MY STATUS --- */}
        <p style={{...styles.sectionTitle, marginTop: 0}}>My Status</p>
        
        {myStatus.length > 0 ? (
          myStatus.map((status, idx) => (
            <div
              key={status._id}
              style={styles.statusItem}
              onClick={() => openStatus(myStatus, idx)}
            >
              <div style={styles.avatarWrapper(true)}>
                {renderThumbnail(status)}
              </div>
              <div style={{flex: 1}}>
                <p style={styles.name}>You</p>
                <p style={styles.caption}>
                    {status.image ? (status.caption || "Media") : status.caption}
                </p>
                <p style={{fontSize: "10px", color: "#64748b", marginTop: "2px"}}>
                    {new Date(status.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </p>
              </div>
              
              <button
                style={styles.deleteBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteStatus(status._id);
                }}
              >
                Delete
              </button>
            </div>
          ))
        ) : (
          <div
            style={styles.statusItem}
            onClick={() => navigate("/status-create")}
          >
            <div style={styles.avatarWrapper(false)}>
                <div style={{...styles.avatar, display: 'flex', alignItems:'center', justifyContent:'center', background:'#475569', color:'white', fontSize:'24px'}}>+</div>
            </div>
            <div>
              <p style={styles.name}>My Status</p>
              <p style={styles.caption}>Tap to add status update</p>
            </div>
          </div>
        )}

        {/* --- RECENT UPDATES --- */}
        <p style={styles.sectionTitle}>Recent Updates</p>
        {statusList.length === 0 && <p style={{color: "#64748b", textAlign:"center"}}>No recent updates</p>}
        
        {statusList.map((s, i) => (
          <div
            key={s._id}
            style={styles.statusItem}
            onClick={() => openStatus(statusList, i)}
          >
            <div style={styles.avatarWrapper(true)}>
               {renderThumbnail(s)}
            </div>
            <div>
              <p style={styles.name}>{s.userName}</p>
              <p style={styles.caption}>
                 {s.image ? (s.caption || "Media") : s.caption}
              </p>
              <p style={{fontSize: "10px", color: "#64748b", marginTop: "2px"}}>
                 {new Date(s.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}