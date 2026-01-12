import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { addAuth } from "../redux/slices/authSlice";
import { checkValidSignInFrom } from "../utils/validate";
import { PiEye, PiEyeClosedLight } from "react-icons/pi";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [load, setLoad] = useState("");
  const [isShow, setIsShow] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const logInUser = (e) => {
    toast.loading("Signing you in...");
    e.target.disabled = true;

    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((response) => response.json())
      .then((json) => {
        setLoad("");
        e.target.disabled = false;
        toast.dismiss();

        if (json.token) {
          localStorage.setItem("token", json.token);
          localStorage.setItem("user", JSON.stringify(json));
          dispatch(addAuth(json.data));
          
          // ✅ REDIRECT TO CHATS (Not Welcome Page)
          navigate("/chats"); 
          
          toast.success(json?.message);
        } else {
          toast.error(json?.message);
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        setLoad("");
        toast.dismiss();
        toast.error("Error : " + error.code);
        e.target.disabled = false;
      });
  };

  const handleLogin = (e) => {
    if (email && password) {
      const validError = checkValidSignInFrom(email, password);
      if (validError) return toast.error(validError);
      setLoad("Loading...");
      logInUser(e);
    } else {
      toast.error("All fields are required.");
    }
  };

  // --- STYLES ---
  const containerStyle = {
    display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "100vh",
    backgroundImage: "url('https://png.pngtree.com/thumb_back/fh260/background/20230716/pngtree-portfolio-displays-and-mobile-apps-with-3d-shapes-chat-messages-and-image_3879137.jpg')",
    backgroundSize: "cover", backgroundPosition: "center", position: "relative",
  };
  const overlayStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0, 0, 0, 0.3)" };
  const formContainerStyle = {
    position: "relative", zIndex: 10, width: "100%", maxWidth: "400px", padding: "2.5rem", borderRadius: "16px",
    backgroundColor: "#ffffff", boxShadow: "0 10px 25px rgba(0,0,0,0.2)", animation: "float 6s ease-in-out infinite",
  };
  const inputStyle = {
    width: "100%", padding: "12px 15px", borderRadius: "8px", border: "1px solid #d1d5db", marginBottom: "1rem",
    outline: "none", backgroundColor: "#fff", color: "#374151", fontSize: "14px",
  };

  return (
    <div style={containerStyle}>
      <div style={overlayStyle}></div>
      <div style={{ position: "relative", zIndex: 10, marginBottom: "1.5rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "white", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>Real Time Communication System</h1>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "600", color: "#e0e7ff", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>ChatConnect</h2>
      </div>
      <div style={formContainerStyle}>
        <h2 style={{ textAlign: "center", fontSize: "1.8rem", fontWeight: "bold", marginBottom: "1.5rem", color: "#1f2937" }}>Welcome Back</h2>
        <form>
          <label style={{color:"#4b5563", fontSize:"13px", marginBottom:"5px", display:"block", fontWeight: "500"}}>Email Address</label>
          <input type="email" style={inputStyle} placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label style={{color:"#4b5563", fontSize:"13px", marginBottom:"5px", display:"block", fontWeight: "500"}}>Password</label>
          <div style={{ position: "relative" }}>
            <input type={isShow ? "text" : "password"} style={inputStyle} placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <span onClick={() => setIsShow(!isShow)} style={{ position: "absolute", right: "15px", top: "12px", cursor: "pointer", color: "#6b7280" }}>{isShow ? <PiEyeClosedLight size={20} /> : <PiEye size={20} />}</span>
          </div>
          <button onClick={(e) => { e.preventDefault(); handleLogin(e); }} style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "none", backgroundColor: "#2563eb", color: "white", fontWeight: "bold", cursor: "pointer", marginTop: "10px", fontSize: "16px" }} disabled={load !== ""}>{load === "" ? "Sign In" : load}</button>
          <div style={{ textAlign: "center", marginTop: "1.5rem" }}><Link to="/signup" style={{ color: "#3b82f6", textDecoration: "none", fontSize: "14px" }}>Don't have an account? Create one</Link></div>
        </form>
      </div>
      <style>{`@keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }`}</style>
    </div>
  );
};

export default SignIn;