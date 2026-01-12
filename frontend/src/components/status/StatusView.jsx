import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { BASE_URL } from "../../config";

export default function StatusView() {
  const navigate = useNavigate();
  const [statusList, setStatusList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // 1. Get Current User ID safely
  const storedUser = JSON.parse(localStorage.getItem("user"));
  // Support both structures: user = { _id: ... } OR user = { data: { _id: ... } }
  const currentUserId = storedUser?.data?._id || storedUser?._id; 

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("statusList")) || [];
    const index = parseInt(localStorage.getItem("statusIndex")) || 0;
    setStatusList(list);
    setCurrentIndex(index);
  }, []);

  if (!statusList.length) return <p style={{color:"white", textAlign:"center", marginTop:"50px"}}>No Status to view</p>;

  const status = statusList[currentIndex];

  // ✅ FIX: Robust Ownership Check
  // We extract the ID string whether 'userId' is an Object or a String
  let statusOwnerId = status.userId;
  if (statusOwnerId && typeof statusOwnerId === 'object') {
      statusOwnerId = statusOwnerId._id; // Extract _id if it's an object
  }

  const isOwner = currentUserId && statusOwnerId && String(currentUserId) === String(statusOwnerId);

  // Debugging: Check console to see why button might be hidden
  // console.log("Owner Check:", { Me: currentUserId, StatusOwner: statusOwnerId, Match: isOwner });

  // Delete Status Handler
  const handleDelete = async () => {
    if (!window.confirm("Delete this status?")) return;
    
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${BASE_URL}/api/status/delete/${status._id}`, {
        method: "DELETE",
        headers: { 
            Authorization: `Bearer ${token}` 
        },
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success("Status deleted  ✅ ");
        
        const updatedList = [...statusList];
        updatedList.splice(currentIndex, 1);
        
        if (updatedList.length === 0) {
          localStorage.removeItem("statusList");
          localStorage.removeItem("statusIndex");
          navigate("/status");
          return;
        }
        
        localStorage.setItem("statusList", JSON.stringify(updatedList));
        const newIndex = currentIndex >= updatedList.length ? 0 : currentIndex;
        localStorage.setItem("statusIndex", newIndex);
        
        setStatusList(updatedList);
        setCurrentIndex(newIndex);
      } else {
        toast.error(data.message || "Failed to delete");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  // --- Render Thumbnail Helper ---
  const renderContent = () => {
    // 1. Image
    if (status.image && !status.image.endsWith(".mp4") && !status.image.endsWith(".webm")) {
        return (
            <img
                src={`${BASE_URL}/uploads/${status.image}`}
                style={{ 
                    maxWidth: "100%", 
                    maxHeight: "70vh", 
                    borderRadius: "12px", 
                    boxShadow: "0 4px 20px rgba(0,0,0,0.5)" 
                }}
                alt="status"
            />
        );
    }
    // 2. Video
    if (status.image && (status.image.endsWith(".mp4") || status.image.endsWith(".webm"))) {
        return (
            <video 
                src={`${BASE_URL}/uploads/${status.image}`} 
                controls 
                autoPlay 
                style={{ 
                    maxWidth: "100%", 
                    maxHeight: "70vh", 
                    borderRadius: "12px", 
                    boxShadow: "0 4px 20px rgba(0,0,0,0.5)" 
                }} 
            />
        );
    }
    // 3. Text Only
    return (
        <div
            style={{
                width: "100%",
                minHeight: "300px",
                maxWidth: "400px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: status.bgColor || "#334155", 
                borderRadius: "20px",
                fontSize: "24px",
                fontWeight: "bold",
                padding: "40px",
                textAlign: "center",
                color: "white",
                boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
                wordBreak: "break-word",
                lineHeight: "1.5",
                textShadow: "0px 2px 4px rgba(0,0,0,0.3)" 
            }}
        >
            {status.caption}
        </div>
    );
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        flexDirection: "column",
        color: "#fff",
        padding: 20,
        position: "relative",
      }}
    >
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          position: "absolute",
          top: 30,
          left: 30,
          fontSize: 24,
          background: "rgba(255,255,255,0.1)",
          color: "#fff",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: "50%",
          width: "45px",
          height: "45px",
          cursor: "pointer",
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(5px)"
        }}
      >
        ←
      </button>

      {/* ✅ DELETE BUTTON (Now robustly checks ownership) */}
      {isOwner && (
        <button
            onClick={handleDelete}
            style={{
                position: "absolute",
                top: 30,
                right: 30,
                fontSize: 14,
                background: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "10px 20px",
                cursor: "pointer",
                zIndex: 10,
                fontWeight: "bold",
                boxShadow: "0 4px 15px rgba(239, 68, 68, 0.4)",
                transition: "transform 0.2s"
            }}
        >
            Delete
        </button>
      )}

      {/* Main Content Area */}
      <div style={{width: "100%", maxWidth: "600px", display: "flex", flexDirection: "column", alignItems: "center"}}>
          
          {/* Header (User Info) */}
          <div style={{display: "flex", alignItems: "center", gap: "12px", width: "100%", marginBottom: "20px", padding: "0 10px"}}>
             <img 
               src={status.userImage || "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg"} 
               alt="user" 
               style={{width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover", border: "2px solid #3b82f6"}}
             />
             <div>
                 {/* ✅ Added textShadow to ensure visibility */}
                 <p style={{margin: 0, fontWeight: "bold", fontSize: "18px", textShadow: "0 2px 4px rgba(0,0,0,0.5)"}}>{status.userName}</p>
                 <p style={{margin: 0, fontSize: "13px", opacity: 0.8, textShadow: "0 2px 4px rgba(0,0,0,0.5)"}}>
                    {new Date(status.createdAt).toLocaleString()}
                 </p>
             </div>
          </div>

          {/* Render Image / Video / Text Card */}
          {renderContent()}
          
          {/* Caption (Only shows below if it's media) */}
          {status.image && status.caption && (
              <p style={{ 
                  marginTop: 20, 
                  fontSize: 16, 
                  textAlign: "center", 
                  background: "rgba(30, 41, 59, 0.8)", 
                  padding: "15px", 
                  borderRadius: "12px",
                  maxWidth: "90%",
                  lineHeight: "1.5",
                  backdropFilter: "blur(5px)"
              }}>
                  {status.caption}
              </p>
          )}
      </div>
    </div>
  );
}