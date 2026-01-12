import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function StatusCreate() {
  const navigate = useNavigate();
  // We don't strictly need user from Redux for the ID anymore (backend handles it), 
  // but we might use it for UI checks.
  const user = useSelector((store) => store.auth); 
  
  const [caption, setCaption] = useState("");
  const [bgColor, setBgColor] = useState("#ccbbbbff");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Image/Video Preview
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  const handleUploadStatus = async () => {
    // 1. Get Token
    const token = localStorage.getItem("token");
    if (!token) {
        toast.error("You are not logged in!");
        return;
    }

    if (!file && !caption.trim()) {
      toast.error("Add a caption or image/video");
      return;
    }

    const formData = new FormData();
    // Backend extracts userId from token, so we don't need to append it manually
    formData.append("caption", caption);
    formData.append("bgColor", bgColor);
    if (file) formData.append("image", file);

    try {
      setLoading(true);
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/status/create`,
        {
          method: "POST",
          headers: {
            // ✅ Send Token in Header
            Authorization: `Bearer ${token}`, 
          },
          body: formData,
        }
      );
      const data = await res.json();
      
      if (data.success) {
        toast.success("Status uploaded  ✅ ");
        navigate("/status");
      } else {
        toast.error(data.message || "Failed to upload");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  // Styles
  const container = {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #a1c4fd, #7e5980ff)",
    padding: 20,
    fontFamily: "Arial, sans-serif",
  };
  const card = {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: "1rem",
    padding: "1.5rem",
    maxWidth: "450px",
    width: "100%",
    boxShadow: "0px 10px 25px rgba(0,0,0,0.2)",
    animation: "float 4s ease-in-out infinite",
  };
  const input = {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "0.75rem",
    border: "1px solid #ccc",
    outline: "none",
  };
  const button = {
    width: "100%",
    padding: "12px",
    borderRadius: "50px",
    border: "none",
    background: "linear-gradient(90deg,#6a11cb,#2575fc)",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.3s ease",
  };
  const previewBox = {
    width: "100%",
    height: "250px",
    marginBottom: "10px",
    borderRadius: "1rem",
    backgroundColor: bgColor,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
    position: "relative",
  };

  return (
    <div style={container}>
      <div style={card}>
        <h2 style={{ textAlign: "center", marginBottom: 15 }}>Create Status</h2>
        
        {/* Preview Area */}
        <div style={previewBox}>
          {preview ? (
            file?.type.startsWith("video") ? (
                <video src={preview} controls style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            ) : (
                <img src={preview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            )
          ) : caption ? (
            <div style={{ padding: 20, textAlign: "center" }}>{caption}</div>
          ) : (
            "Live Preview"
          )}
        </div>

        {/* Caption */}
        <input
          style={input}
          type="text"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        {/* File Input (Image & Video) */}
        <input
          style={{ ...input, padding: "3px" }}
          type="file"
          accept="image/*,video/*"
          onChange={handleFileChange}
        />

        {/* Background Color Picker */}
        <input
          style={{ width: "100%", height: "40px", marginBottom: "10px", cursor: "pointer" }}
          type="color"
          value={bgColor}
          onChange={(e) => setBgColor(e.target.value)}
        />

        {/* Upload Button */}
        <button style={button} onClick={handleUploadStatus} disabled={loading}>
          {loading ? "Uploading..." : "Upload Status"}
        </button>

        {/* Back Button */}
        <button
          style={{ ...button, marginTop: "10px", background: "#ccc", color: "#000" }}
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>
      <style>
        {`
          @keyframes float {
            0%,100% { transform: translateY(0);}
            50% { transform: translateY(-8px);}
          }
        `}
      </style>
    </div>
  );
}