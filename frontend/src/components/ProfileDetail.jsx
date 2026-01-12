import React, { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setProfileDetail } from "../redux/slices/conditionSlice";
import { addAuth } from "../redux/slices/authSlice";
import { FaArrowLeft, FaCamera, FaPen, FaCheck, FaTrash, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import { LuLoader } from "react-icons/lu";

const ProfileDetail = () => {
  const dispatch = useDispatch();
  const user = useSelector((store) => store.auth);
  const token = localStorage.getItem("token");

  // State for Editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form States
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [bio, setBio] = useState(user?.bio || "Hey there! I am using ChatConnect.");
  
  const fileInputRef = useRef(null);

  // Helper to determine image source (URL or Upload)
  const getProfileImage = (img) => {
    if (!img) return "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";
    if (img.startsWith("http")) return img;
    return `${import.meta.env.VITE_BACKEND_URL}/uploads/${img}`;
  };

  // ✅ HANDLE UPDATE (Name / Bio)
  const handleSaveText = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ firstName, lastName, bio }),
      });
      const data = await res.json();
      if (res.ok) {
        dispatch(addAuth(data.data)); // Update Redux
        localStorage.setItem("user", JSON.stringify({ ...JSON.parse(localStorage.getItem("user")), data: data.data }));
        toast.success("Profile Updated!");
        setIsEditingName(false);
        setIsEditingBio(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // ✅ HANDLE IMAGE UPLOAD
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/update`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }, // No Content-Type for FormData
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        dispatch(addAuth(data.data));
        localStorage.setItem("user", JSON.stringify({ ...JSON.parse(localStorage.getItem("user")), data: data.data }));
        toast.success("Profile Picture Updated!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload image");
    } finally {
      setLoading(false);
    }
  };

  // ✅ HANDLE IMAGE REMOVE
  const handleRemoveImage = async () => {
    if(!window.confirm("Remove profile picture?")) return;
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ removeImage: "true" }),
      });
      const data = await res.json();
      if (res.ok) {
        dispatch(addAuth(data.data));
        localStorage.setItem("user", JSON.stringify({ ...JSON.parse(localStorage.getItem("user")), data: data.data }));
        toast.success("Profile Picture Removed");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // --- STYLES ---
  const styles = {
    overlay: {
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      backgroundColor: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", justifyContent: "flex-start"
    },
    drawer: {
      width: "400px", maxWidth: "100%", height: "100%", 
      backgroundColor: "#e0e0e0ff", // Dark Slate
      boxShadow: "5px 0 15px rgba(0,0,0,0.5)",
      display: "flex", flexDirection: "column",
      borderRight: "1px solid #334155",
      animation: "slideIn 0.3s ease-out"
    },
    header: {
      height: "110px", backgroundColor: "#6a9dceff", display: "flex", alignItems: "flex-end",
      padding: "20px", color: "white", fontSize: "18px", fontWeight: "bold", gap: "15px"
    },
    backBtn: { cursor: "pointer", marginBottom: "4px" },
    content: {
      flex: 1, padding: "30px", overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: "25px"
    },
    imgContainer: {
      position: "relative", width: "200px", height: "200px",
      borderRadius: "50%", overflow: "hidden", border: "4px solid #334155",
      group: "group" // for hover effects logic
    },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    imgOverlay: {
      position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
      backgroundColor: "rgba(0,0,0,0.4)", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", color: "white", opacity: 0,
      transition: "opacity 0.3s", cursor: "pointer"
    },
    section: { width: "100%", backgroundColor: "#1e293b", padding: "15px", borderRadius: "10px" },
    label: { color: "#38bdf8", fontSize: "13px", marginBottom: "5px", fontWeight: "600" },
    inputGroup: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" },
    text: { color: "white", fontSize: "16px", flex: 1 },
    input: {
      flex: 1, backgroundColor: "transparent", border: "none", borderBottom: "2px solid #38bdf8",
      color: "white", fontSize: "16px", padding: "5px 0", outline: "none"
    },
    iconBtn: { cursor: "pointer", color: "#94a3b8", fontSize: "16px" },
    saveBtn: { cursor: "pointer", color: "#4ade80", fontSize: "18px" } // Green check
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.drawer}>
        {/* Header */}
        <div style={styles.header}>
          <div onClick={() => dispatch(setProfileDetail())} style={styles.backBtn}><FaArrowLeft /></div>
          <span>Profile</span>
        </div>

        {/* Content */}
        <div style={styles.content}>
          
          {/* 1. Profile Picture */}
          <div 
            style={styles.imgContainer} 
            onMouseEnter={(e) => e.currentTarget.lastChild.style.opacity = 1}
            onMouseLeave={(e) => e.currentTarget.lastChild.style.opacity = 0}
          >
            <img src={getProfileImage(user?.image)} alt="profile" style={styles.img} />
            {loading ? (
                <div style={{...styles.imgOverlay, opacity: 1}}><LuLoader className="animate-spin" size={30}/></div>
            ) : (
                <div style={styles.imgOverlay}>
                    <FaCamera size={24} style={{marginBottom:"5px"}} />
                    <span style={{fontSize:"12px", textAlign:"center"}}>
                        CHANGE<br/>PROFILE PHOTO
                    </span>
                    <input 
                        ref={fileInputRef} 
                        type="file" 
                        hidden 
                        accept="image/*" 
                        onChange={handleImageUpload} 
                    />
                    {/* Invisible overlay click triggers input */}
                    <div 
                        style={{position:"absolute", top:0, left:0, width:"100%", height:"100%"}} 
                        onClick={() => fileInputRef.current.click()}
                    ></div>
                    
                    {/* Trash Icon */}
                    <div 
                        onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}
                        style={{position:"absolute", bottom:"20px", right:"20px", zIndex: 10}}
                        title="Remove Photo"
                    >
                        <FaTrash className="hover:text-red-500 transition-colors" />
                    </div>
                </div>
            )}
          </div>

          {/* 2. Your Name */}
          <div style={styles.section}>
            <p style={styles.label}>Your Name</p>
            <div style={styles.inputGroup}>
              {isEditingName ? (
                <>
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" style={styles.input} autoFocus />
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" style={styles.input} />
                  <div onClick={handleSaveText} style={styles.saveBtn}><FaCheck /></div>
                </>
              ) : (
                <>
                  <p style={styles.text}>{user?.firstName} {user?.lastName}</p>
                  <div onClick={() => setIsEditingName(true)} style={styles.iconBtn}><FaPen /></div>
                </>
              )}
            </div>
          </div>

          {/* 3. About / Bio */}
          <div style={styles.section}>
            <p style={styles.label}>About</p>
            <div style={styles.inputGroup}>
              {isEditingBio ? (
                <>
                  <input value={bio} onChange={(e) => setBio(e.target.value)} style={styles.input} autoFocus />
                  <div onClick={handleSaveText} style={styles.saveBtn}><FaCheck /></div>
                </>
              ) : (
                <>
                  <p style={styles.text}>{user?.bio || "Hey there! I am using ChatConnect."}</p>
                  <div onClick={() => setIsEditingBio(true)} style={styles.iconBtn}><FaPen /></div>
                </>
              )}
            </div>
          </div>

        </div>
      </div>
      
      {/* Animation Style */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export default ProfileDetail;