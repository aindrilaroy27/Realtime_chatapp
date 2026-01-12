import React, { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addAuth } from "../redux/slices/authSlice";
import {
  MdNotificationsActive,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdPublic,
} from "react-icons/md";
import { FaRegDotCircle, FaSignOutAlt, FaUserCircle } from "react-icons/fa";
import {
  setHeaderMenu,
  setLoading,
  setNotificationBox,
  setProfileDetail,
} from "../redux/slices/conditionSlice";
import { addSelectedChat } from "../redux/slices/myChatSlice";
import socket from "../socket/socket";
import { toast } from "react-toastify";

const Header = () => {
  const user = useSelector((store) => store.auth);
  const isHeaderMenu = useSelector((store) => store.condition.isHeaderMenu);
  const newMessageRecieved = useSelector(
    (store) => store.myChat?.newMessageRecieved || []
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation(); // ✅ Get current path
  const token = localStorage.getItem("token");

  // Helper for Profile Image
  const getProfileImage = (image) => {
    if (!image) return "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";
    if (image.startsWith("http")) return image;
    return `${import.meta.env.VITE_BACKEND_URL}/uploads/${image}`;
  };

  const getAuthUser = async (token) => {
    try {
      dispatch(setLoading(true));
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/user/profile`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const json = await res.json();
      dispatch(addAuth(json.data));
    } catch (err) {
      console.error(err);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    if (token) {
      getAuthUser(token);
      // Redirect logged-in users away from public pages
      if (pathname === "/signin" || pathname === "/signup" || pathname === "/") {
        navigate("/chats");
      }
    }
    dispatch(setHeaderMenu(false));
  }, [token, pathname]);

  const headerMenuBox = useRef(null);
  const headerUserBox = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        headerMenuBox.current &&
        !headerUserBox.current?.contains(event.target) &&
        !headerMenuBox.current.contains(event.target)
      ) {
        dispatch(setHeaderMenu(false));
      }
    };
    if (isHeaderMenu) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isHeaderMenu]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/"); 
    window.location.reload();
  };

  const handleGlobalChat = async () => {
    try {
      dispatch(setLoading(true));
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/chat/global`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const json = await res.json();
      if (json.data) {
        dispatch(addSelectedChat(json.data));
        if (pathname !== "/chats") navigate("/chats");
        socket.emit("join chat", json.data._id);
        toast.success("Joined Global Chat 🌍");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to join Global Chat");
    } finally {
      dispatch(setLoading(false));
    }
  };

  // --- STYLES ---
  const styles = {
    container: {
      width: "100%", height: "80px", background: "linear-gradient(70deg, #473f63ff 3%, #e6a9d8ff 100%", borderBottom: "2px solid #02008bff",
      display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 30px",
      position: "fixed", top: 0, zIndex: 50, boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    },
    logoSection: { display: "flex", alignItems: "center", gap: "15px", textDecoration: "none" },
    logoImg: { height: "45px", width: "45px", borderRadius: "50%", objectFit: "cover", border: "2px solid white", padding: "2px", backgroundColor: "white" },
    logoText: { fontSize: "24px", fontWeight: "bold", color: "white", margin: 0, letterSpacing: "0.5px" },
    rightSection: { display: "flex", alignItems: "center", gap: "20px" },
    iconWrapper: { cursor: "pointer", color: "#cbd5e1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", position: "relative", transition: "color 0.2s" },
    notificationBadge: { position: "absolute", top: "-5px", right: "-5px", height: "18px", width: "18px", backgroundColor: "#ef4444", color: "white", fontSize: "10px", fontWeight: "bold", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #0f172a" },
    userMenuTrigger: { display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", backgroundColor: "#534886ff", padding: "5px 15px", borderRadius: "30px", border: "1px solid #334155" },
    userImg: { height: "35px", width: "35px", borderRadius: "50%", objectFit: "cover", border: "1px solid #94a3b8" },
    dropdown: { position: "absolute", top: "75px", right: "30px", width: "200px", backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.5)", padding: "5px 0", display: "flex", flexDirection: "column" },
    dropdownItem: { padding: "12px 20px", color: "#f1f5f9", cursor: "pointer", display: "flex", alignItems: "center", gap: "10px", fontSize: "18px" },
  };

  return (
    <div style={styles.container}>
      {/* Logo Link */}
      <Link to={user ? "/chats" : "/"} style={styles.logoSection}>
        <img 
          src="https://cdn-icons-png.flaticon.com/512/2462/2462719.png" 
          alt="Logo" 
          style={styles.logoImg}
        />
        <h1 style={styles.logoText}>Realtime ChatApp</h1>
      </Link>

      {/* Right Side Logic */}
      {user ? (
        <div style={styles.rightSection}>
          <div title="Global Chat" onClick={handleGlobalChat} style={{...styles.iconWrapper, color: "#38bdf8"}}><MdPublic /></div>
          <div title="Status" onClick={() => navigate("/status")} style={styles.iconWrapper}><FaRegDotCircle /></div>
          <div style={styles.iconWrapper} onClick={() => dispatch(setNotificationBox(true))}>
            <MdNotificationsActive />
            {newMessageRecieved.length > 0 && (
              <span style={styles.notificationBadge}>{newMessageRecieved.length}</span>
            )}
          </div>
          <div ref={headerUserBox} onClick={() => dispatch(setHeaderMenu(!isHeaderMenu))} style={styles.userMenuTrigger}>
            <img src={getProfileImage(user?.image)} alt="user" style={styles.userImg} />
            <span style={{color: "white", fontSize: "14px", fontWeight: "500", textTransform: "capitalize"}}>{user?.firstName}</span>
            {isHeaderMenu ? <MdKeyboardArrowUp color="white" /> : <MdKeyboardArrowDown color="white" />}
          </div>

          {isHeaderMenu && (
            <div ref={headerMenuBox} style={styles.dropdown}>
              <div style={styles.dropdownItem} onClick={() => { dispatch(setHeaderMenu(false)); dispatch(setProfileDetail()); }}>
                <FaUserCircle /> <span>My Profile</span>
              </div>
              <div style={{height: "1px", backgroundColor: "#334155", margin: "4px 10px"}}></div>
              <div style={{...styles.dropdownItem, color: "#f87171"}} onClick={handleLogout}>
                <FaSignOutAlt /> <span>Logout</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        // ✅ Guest View: Only show 'Sign In' if NOT on Welcome Page ("/")
        pathname !== "/" && (
          <Link to="/signin" style={{textDecoration:'none'}}>
            <button style={{background: "#3b82f6", color: "white", padding: "8px 20px", borderRadius: "5px", border: "none", fontWeight: "bold", cursor: "pointer"}}>Sign In</button>
          </Link>
        )
      )}
    </div>
  );
};

export default Header;