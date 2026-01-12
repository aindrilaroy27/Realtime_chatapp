import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaRocket, FaShieldAlt, FaGlobe, FaBolt } from "react-icons/fa";

const Welcome = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) navigate("/chats");
  }, [token, navigate]);

  const styles = {
    container: {
      minHeight: "85vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(255,255,255,0.02)",
      color: "white",
      textAlign: "center",
      padding: "20px",
      position: "relative",
      overflow: "hidden",
    },

    heroGlass: {
      zIndex: 10,
      maxWidth: "900px",
      padding: "40px",
      borderRadius: "25px",
      background: "rgba(255, 255, 255, 0.06)",
      backdropFilter: "blur(12px)",
      border: "1px solid rgba(255,255,255,0.15)",
      boxShadow: "0 0 60px rgba(255,255,255,0.12)",
      animation: "fadeIn 1s ease-in-out",
    },

    smallHeading: {
      fontSize: "1.4rem",
      fontWeight: "600",
      letterSpacing: "1px",
      marginBottom: "8px",
      color: "white",
      textShadow: "0 0 10px #ffffffaa",
    },

    smallHeading2: {
      fontSize: "1.8rem",
      fontWeight: "700",
      marginBottom: "25px",
      color: "white",
      textShadow: "0 0 14px #ffffffaa",
    },

    title: {
      fontSize: "3.8rem",
      fontWeight: "800",
      marginBottom: "20px",
      color: "white",
      textShadow: "0 0 20px #ffffffaa, 0 0 35px #9b5cff",
    },

    description: {
      fontSize: "1.3rem",
      color: "#ffffffdd",
      marginBottom: "40px",
      lineHeight: "1.6",
      textShadow: "0 0 8px #ffffff77",
    },

    button: {
      padding: "15px 45px",
      fontSize: "18px",
      fontWeight: "bold",
      background: "linear-gradient(90deg,#6366f1,#a855f7,#ec4899)",
      color: "white",
      border: "none",
      borderRadius: "30px",
      cursor: "pointer",
      boxShadow: "0 10px 30px rgba(147, 51, 234, 0.5)",
      transition: "transform 0.2s, box-shadow 0.2s",
      display: "inline-flex",
      alignItems: "center",
      gap: "10px",
    },

    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "30px",
      marginTop: "60px",
      width: "100%",
      maxWidth: "1000px",
    },

    card: {
      background: "rgba(255,255,255,0.12)",
      padding: "20px",
      borderRadius: "16px",
      border: "1px solid rgba(255,255,255,0.2)",
      backdropFilter: "blur(8px)",
      textAlign: "left",
      boxShadow: "0 0 20px rgba(255,255,255,0.1)",
    },

    cardIcon: { fontSize: "34px", marginBottom: "15px", color: "#60a5fa" },
    cardTitle: { fontSize: "20px", fontWeight: "bold", marginBottom: "10px", color: "#fff" },
    cardText: { fontSize: "14px", color: "#fdfdfd" },
  };

  return (
    <div style={styles.container}>
      
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundImage:
            "url('https://png.pngtree.com/thumb_back/fh260/background/20230716/pngtree-portfolio-displays-and-mobile-apps-with-3d-shapes-chat-messages-and-image_3879137.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.28,
          filter: "blur(0px) brightness(1.15)",
          zIndex: 0,
        }}
      ></div>

      <div style={styles.heroGlass}>

        {/* NEW HEADINGS */}
        <h3 style={styles.smallHeading2}>Welcome to Real Time Communication System</h3>
        <h1 style={styles.title}>Chat_Connect</h1>

        

        <p style={styles.description}>
          Experience next-generation communication — fast, secure, real-time messaging
          designed to keep you connected.
        </p>

        <button style={styles.button} onClick={() => navigate("/signin")}>
          Get Started <FaRocket />
        </button>

        <div style={styles.grid}>
          <div style={styles.card}>
            <div style={styles.cardIcon}><FaBolt /></div>
            <h3 style={styles.cardTitle}>Real-Time</h3>
            <p style={styles.cardText}>Instant messaging powered by Socket.io.</p>
          </div>

          <div style={styles.card}>
            <div style={styles.cardIcon}><FaShieldAlt /></div>
            <h3 style={styles.cardTitle}>Secure</h3>
            <p style={styles.cardText}>JWT authentication & encrypted data protection.</p>
          </div>

          <div style={styles.card}>
            <div style={styles.cardIcon}><FaGlobe /></div>
            <h3 style={styles.cardTitle}>Global Access</h3>
            <p style={styles.cardText}>Connect with users worldwide in seconds.</p>
          </div>
        </div>
      </div>

      <style>
        {`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}
      </style>
    </div>
  );
};

export default Welcome;
