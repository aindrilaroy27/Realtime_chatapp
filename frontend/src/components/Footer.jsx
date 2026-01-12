import React from "react";
import { FaLinkedin, FaInstagram, FaEnvelope } from "react-icons/fa";
import { Link } from "react-router-dom";

const Footer = () => {
  const styles = {
    footer: {
      width: "100%",
      background: "linear-gradient(180deg, #473f63ff 0%, #e6a9d8ff 100%)", // Dark Slate (Matches Home/Header)
      borderTop: "1px solid #1e293b",
      padding: "50px 0 20px 0",
      color: "#94a3b8", // Slate 400 text
      fontSize: "14px",
      marginTop: "auto",
      fontFamily: "Arial, sans-serif",
    },
    container: {
      maxWidth: "1400px",
      margin: "0 auto",
      padding: "0 40px",
      display: "flex",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "30px",
    },
    column: {
      flex: "1",
      minWidth: "200px",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    },
    brandTitle: {
      fontSize: "20px",
      fontWeight: "bold",
      color: "#60b5faff",
       
      marginBottom: "8px",
      display: "flex", 
      alignItems: "center",
      gap: "8px"
    },
    sectionTitle: {
      fontSize: "16px",
      fontWeight: "600",
      color: "#e2e8f0", 
      marginBottom: "10px",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    },
    text: {
      lineHeight: "1.6",
      color: "#cbd5e1", // Slate 300
    },
    link: {
      textDecoration: "none",
      color: "#94a3b8",
      transition: "color 0.2s ease",
      cursor: "pointer",
      display: "inline-block",
    },
    iconLink: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      textDecoration: "none",
      color: "#515a68ff",
      marginBottom: "8px",
      cursor: "pointer",
    },
    bottomBar: {
      marginTop: "40px",
      borderTop: "1px solid #95acceff",
      paddingTop: "20px",
      textAlign: "center",
      color: "#feffffff",
      fontSize: "13px",
    },
  };

  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        
        {/* 1. Brand / About */}
        <div style={{ ...styles.column, flex: 2 }}>
          <h2 style={styles.brandTitle}>
            Realtime Chat Application 
            <span style={{ fontSize: "14px" }}></span>
          </h2>
          <p style={{ ...styles.text, maxWidth: "300px" }}>
            ChatConnect: Secure real-time messaging, global chat, and video statuses in a sleek, modern interface.
          </p>
        </div>

        {/* 2. Contact Info */}
        <div style={styles.column}>
          <h3 style={styles.sectionTitle}>Contact</h3>
          <p style={styles.text}>ICIS College</p>
          <p style={styles.text}>Bankura, West Bengal</p>
          <p style={styles.text}>Pincode - 123456</p>
          <a href="mailto:support@chatconnect.com" style={{ ...styles.link, color: "#3b82f6", marginTop: "5px" }}>
            support@chatconnect.com
          </a>
        </div>

        {/* 3. Pages */}
        <div style={styles.column}>
          <h3 style={styles.sectionTitle}>Pages</h3>
          <Link to="/" style={styles.link}>Home</Link>
          <Link to="/signin" style={styles.link}>Sign In</Link>
          <Link to="/signup" style={styles.link}>Sign Up</Link>
          <Link to="/status" style={styles.link}>Status Updates</Link>
        </div>

        {/* 4. Social Links */}
        <div style={styles.column}>
          <h3 style={styles.sectionTitle}>Social Links</h3>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer" style={styles.iconLink}>
            <FaLinkedin size={18} /> LinkedIn
          </a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" style={styles.iconLink}>
            <FaInstagram size={18} /> Instagram
          </a>
          <a href="mailto:info@email.com" style={styles.iconLink}>
            <FaEnvelope size={18} /> E-Mail
          </a>
        </div>

      </div>

      {/* Bottom Copyright */}
      <div style={styles.bottomBar}>
        &copy; {new Date().getFullYear()} Realtime ChatApp. All rights reserved.                                                                           creator:Krishnendu Chattaraj    
      </div>
    </footer>
  );
};

export default Footer;