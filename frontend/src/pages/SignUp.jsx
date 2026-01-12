import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { checkValidSignUpFrom } from "../utils/validate";
import { PiEye, PiEyeClosedLight } from "react-icons/pi";

const SignUp = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [load, setLoad] = useState("");
  const [isShow, setIsShow] = useState(false);
  const navigate = useNavigate();

  const signUpUser = (e) => {
    toast.loading("Creating your account...");
    e.target.disabled = true;

    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName, lastName, email, password }),
    })
      .then((response) => response.json())
      .then((json) => {
        setLoad("");
        e.target.disabled = false;
        toast.dismiss();

        if (json.token) {
          navigate("/signin");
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

  const handleSignup = (e) => {
    if (firstName && lastName && email && password) {
      const validError = checkValidSignUpFrom(
        firstName,
        lastName,
        email,
        password
      );
      if (validError) return toast.error(validError);
      setLoad("Loading...");
      signUpUser(e);
    } else {
      toast.error("All fields are required.");
    }
  };

  // --- STYLES (Matches SignIn.jsx) ---
  const containerStyle = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    // ✅ Same Original Image
    backgroundImage: "url('https://png.pngtree.com/thumb_back/fh260/background/20230716/pngtree-portfolio-displays-and-mobile-apps-with-3d-shapes-chat-messages-and-image_3879137.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative",
  };

  const overlayStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    // ✅ Same Light Overlay
    backgroundColor: "rgba(0, 0, 0, 0.2)", 
  };

  const formContainerStyle = {
    position: "relative",
    zIndex: 10,
    width: "100%",
    maxWidth: "400px",
    padding: "2rem",
    borderRadius: "16px",
    backgroundColor: "rgba(255, 255, 255, 0.85)", 
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(255, 255, 255, 0.5)",
    boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)",
    // ✅ Floating Animation
    animation: "float 6s ease-in-out infinite",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 15px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    marginBottom: "0.8rem",
    outline: "none",
    // ✅ Solid White Input
    backgroundColor: "#ffffff",
    color: "#333",
    fontSize: "14px",
  };

  const buttonStyle = {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#2563eb",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.3s ease",
    marginTop: "10px",
    boxShadow: "0 4px 10px rgba(37, 99, 235, 0.3)",
  };

  const labelStyle = {
    color: "#4b5563", 
    fontSize: "13px", 
    marginBottom: "4px", 
    display: "block", 
    fontWeight: "500"
  };

  return (
    <div style={containerStyle}>
      <div style={overlayStyle}></div>
      
      <div style={{ position: "relative", zIndex: 10, marginBottom: "1.5rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "800", color: "white", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
          ChatConnect
        </h1>
      </div>

      <div style={formContainerStyle}>
        <h2 style={{ textAlign: "center", fontSize: "1.8rem", fontWeight: "bold", marginBottom: "1.5rem", color: "#1f2937" }}>
          Create Account
        </h2>
        <form>
          <label style={labelStyle}>First Name</label>
          <input
            type="text"
            style={inputStyle}
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />

          <label style={labelStyle}>Last Name</label>
          <input
            type="text"
            style={inputStyle}
            placeholder="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />

          <label style={labelStyle}>Email Address</label>
          <input
            type="email"
            style={inputStyle}
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          
          <label style={labelStyle}>Password</label>
          <div style={{ position: "relative" }}>
            <input
              type={isShow ? "text" : "password"}
              style={inputStyle}
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span
              onClick={() => setIsShow(!isShow)}
              style={{ position: "absolute", right: "15px", top: "10px", cursor: "pointer", color: "#6b7280" }}
            >
              {isShow ? <PiEyeClosedLight size={20} /> : <PiEye size={20} />}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.preventDefault();
              handleSignup(e);
            }}
            style={buttonStyle}
            disabled={load !== ""}
          >
            {load === "" ? "Sign Up" : load}
          </button>

          <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
            <span style={{color: "#6b7280", fontSize: "14px"}}>Already have an account? </span>
            <Link to="/signin" style={{ color: "#2563eb", textDecoration: "none", fontWeight: "bold", fontSize: "14px" }}>
              Sign In
            </Link>
          </div>
        </form>
      </div>

      {/* ✅ Animation Keyframes */}
      <style>
        {`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-15px); }
            100% { transform: translateY(0px); }
          }
        `}
      </style>
    </div>
  );
};

export default SignUp;