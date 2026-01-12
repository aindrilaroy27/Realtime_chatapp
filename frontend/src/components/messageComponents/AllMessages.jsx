import React, { Fragment, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { VscCheckAll } from "react-icons/vsc";
import { CgChevronDoubleDown } from "react-icons/cg";
import {
  SimpleDateMonthDay,
  SimpleTime,
} from "../../utils/formateDateTime";

const AllMessages = ({ allMessage }) => {
  const chatBox = useRef();
  const adminId = useSelector((store) => store.auth?._id);
  const isTyping = useSelector((store) => store?.condition?.isTyping);
  const [scrollShow, setScrollShow] = useState(true);

  // Auto Scroll to Bottom
  const handleScrollDownChat = () => {
    if (chatBox.current) {
      chatBox.current.scrollTo({
        top: chatBox.current.scrollHeight,
      });
    }
  };

  useEffect(() => {
    handleScrollDownChat();
    // Logic to show/hide scroll button
    if (chatBox.current.scrollHeight == chatBox.current.clientHeight) {
      setScrollShow(false);
    }
    const handleScroll = () => {
      const currentScrollPos = chatBox.current.scrollTop;
      if (
        currentScrollPos + chatBox.current.clientHeight <
        chatBox.current.scrollHeight - 30
      ) {
        setScrollShow(true);
      } else {
        setScrollShow(false);
      }
    };
    const chatBoxCurrent = chatBox.current;
    chatBoxCurrent.addEventListener("scroll", handleScroll);
    return () => {
      chatBoxCurrent.removeEventListener("scroll", handleScroll);
    };
  }, [allMessage, isTyping]);

  // --- Inline Styles ---
  const styles = {
    container: {
      flex: 1, 
      width: "100%",
      padding: "10px 15px",
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      backgroundColor: "transparent"
    },
    scrollToBottomBtn: {
      position: "absolute",
      bottom: "80px",
      right: "20px",
      cursor: "pointer",
      zIndex: 20,
      color: "rgba(255,255,255,0.7)",
      backgroundColor: "rgba(0,0,0,0.6)",
      padding: "6px",
      borderRadius: "50%",
    },
    media: {
        borderRadius: "8px", 
        maxHeight: "250px", 
        width: "100%", 
        objectFit: "cover", 
        marginBottom: "5px", 
        cursor: "pointer"
    }
  };

  return (
    <>
      {scrollShow && (
        <div style={styles.scrollToBottomBtn} onClick={handleScrollDownChat}>
          <CgChevronDoubleDown title="Scroll Down" fontSize={24} />
        </div>
      )}
      
      <div style={styles.container} className="scroll-style" ref={chatBox}>
        {allMessage?.map((message, idx) => {
          // Check if video file
          const isVideo = message.image && (message.image.endsWith(".mp4") || message.image.endsWith(".webm") || message.image.endsWith(".mkv"));

          return (
            <Fragment key={message._id}>
              {/* Date Separator */}
              <div style={{position: "sticky", top: 0, display: "flex", justifyContent: "center", zIndex: 10, marginBottom: "10px"}}>
                {new Date(allMessage[idx - 1]?.updatedAt).toDateString() !==
                  new Date(message?.updatedAt).toDateString() && (
                  <span style={{fontSize: "12px", color: "#94a3b8", backgroundColor: "#1e293b", padding: "4px 12px", borderRadius: "10px"}}>
                    {SimpleDateMonthDay(message?.updatedAt)}
                  </span>
                )}
              </div>

              {/* Message Block */}
              <div
                style={{
                    display: "flex", 
                    alignItems: "flex-start", 
                    gap: "8px",
                    flexDirection: message?.sender?._id === adminId ? "row-reverse" : "row"
                }}
              >
                {/* Avatar (Group only) */}
                {message?.chat?.isGroupChat && message?.sender?._id !== adminId && (
                    <div style={{width: "30px"}}>
                        {(allMessage[idx + 1]?.sender?._id !== message?.sender?._id) && (
                            <img
                            src={message?.sender?.image}
                            alt=""
                            style={{height: "30px", width: "30px", borderRadius: "50%", objectFit: "cover"}}
                            />
                        )}
                    </div>
                )}

                {/* Message Bubble */}
                <div
                  style={{
                      maxWidth: "75%",
                      padding: "8px 12px",
                      borderRadius: "12px",
                      backgroundColor: message?.sender?._id === adminId ? "#059669" : "#1e293b",
                      color: message?.sender?._id === adminId ? "white" : "#e2e8f0",
                      borderBottomRightRadius: message?.sender?._id === adminId ? "0" : "12px",
                      borderBottomLeftRadius: message?.sender?._id !== adminId ? "0" : "12px",
                      position: "relative",
                      boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
                  }}
                >
                  {/* Sender Name */}
                  {message?.chat?.isGroupChat && message?.sender?._id !== adminId && (
                      <span style={{fontSize: "11px", fontWeight: "bold", color: "#6ee7b7", display: "block", marginBottom: "2px"}}>
                        {message?.sender?.firstName}
                      </span>
                  )}

                  <div style={{display: "flex", flexDirection: "column"}}>
                    {/* ✅ MEDIA RENDERING (Video or Image) */}
                    {message.image && (
                      isVideo ? (
                        <video 
                            src={`${import.meta.env.VITE_BACKEND_URL}/uploads/${message.image}`}
                            controls
                            style={styles.media}
                        />
                      ) : (
                        <img
                            src={`${import.meta.env.VITE_BACKEND_URL}/uploads/${message.image}`}
                            alt="shared media"
                            style={styles.media}
                            onClick={() => window.open(`${import.meta.env.VITE_BACKEND_URL}/uploads/${message.image}`, '_blank')}
                        />
                      )
                    )}

                    {/* Text */}
                    {message.message && (
                        <span style={{wordBreak: "break-word", fontSize: "15px"}}>{message?.message}</span>
                    )}

                    {/* Time */}
                    <div style={{display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "4px", marginTop: "2px"}}>
                        <span style={{fontSize: "10px", color: "rgba(255,255,255,0.6)"}}>
                            {SimpleTime(message?.updatedAt)}
                        </span>
                        {message?.sender?._id === adminId && (
                            <VscCheckAll color="white" fontSize={12} />
                        )}
                    </div>
                  </div>
                </div>
              </div>
            </Fragment>
          );
        })}
        {isTyping && (
          <div style={{color: "#94a3b8", fontSize: "12px", marginLeft: "10px"}}>
            Typing...
          </div>
        )}
      </div>
    </>
  );
};

export default AllMessages;