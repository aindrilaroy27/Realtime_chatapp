import React, { useEffect, useRef, useState } from "react";
import { FaFolderOpen, FaPaperPlane } from "react-icons/fa";
import { MdOutlineClose } from "react-icons/md"; 
import { useDispatch, useSelector } from "react-redux";
import { setSendLoading, setTyping } from "../../redux/slices/conditionSlice";
import {
  addNewMessage,
  addNewMessageId,
} from "../../redux/slices/messageSlice";
import { LuLoader } from "react-icons/lu";
import { toast } from "react-toastify";
import socket from "../../socket/socket";

let lastTypingTime;

const MessageSend = ({ chatId }) => {
  const token = localStorage.getItem("token"); // Get token safely

  const mediaFile = useRef();
  const [mediaBox, setMediaBox] = useState(false); 
  const [mediaURL, setMediaURL] = useState("");   
  const [file, setFile] = useState(null);         
  const [newMessage, setMessage] = useState("");
  
  const dispatch = useDispatch();
  const isSendLoading = useSelector((store) => store?.condition?.isSendLoading);
  const isSocketConnected = useSelector((store) => store?.condition?.isSocketConnected);
  const selectedChat = useSelector((store) => store?.myChat?.selectedChat);
  const isTyping = useSelector((store) => store?.condition?.isTyping);

  useEffect(() => {
    socket.on("typing", () => dispatch(setTyping(true)));
    socket.on("stop typing", () => dispatch(setTyping(false)));
  }, []);

  // Handle File Selection
  const handleMediaBox = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setMediaURL(url);
      setMediaBox(true);
    }
  };

  // Clear File Selection
  const clearMediaFile = () => {
    if (mediaFile.current) mediaFile.current.value = "";
    setMediaURL("");
    setFile(null);
    setMediaBox(false);
  };

  // Send Message
  const handleSendMessage = async () => {
    if ((!newMessage.trim() && !file)) return; 

    socket.emit("stop typing", selectedChat._id);
    dispatch(setSendLoading(true));

    const formData = new FormData();
    formData.append("message", newMessage); 
    formData.append("chatId", chatId);
    if (file) {
      formData.append("image", file); // Backend uses 'image' field for both photos/videos
    }

    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/message`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.data) {
            dispatch(addNewMessageId(json?.data?._id));
            dispatch(addNewMessage(json?.data));
            socket.emit("new message", json.data);
            setMessage("");
            clearMediaFile();
        } else {
            toast.error(json.message || "Failed to send");
        }
        dispatch(setSendLoading(false));
      })
      .catch((err) => {
        console.log(err);
        dispatch(setSendLoading(false));
        toast.error("Message Sending Failed");
      });
  };

  const handleTyping = (e) => {
    setMessage(e.target?.value);
    if (!isSocketConnected) return;
    if (!isTyping) {
      socket.emit("typing", selectedChat._id);
    }
    lastTypingTime = new Date().getTime();
    let timerLength = 3000;
    let stopTyping = setTimeout(() => {
      let timeNow = new Date().getTime();
      let timeDiff = timeNow - lastTypingTime;
      if (timeDiff > timerLength) {
        socket.emit("stop typing", selectedChat._id);
      }
    }, timerLength);
    return () => clearTimeout(stopTyping);
  };

  return (
    <>
      {/* Preview Box */}
      {mediaBox && (
        <div className="border border-slate-700 rounded-md absolute bottom-[8vh] mb-1 left-4 bg-slate-900 w-60 h-48 z-10 p-1 shadow-2xl flex items-center justify-center">
           {/* ✅ Check file type for Preview */}
           {file?.type.startsWith("video") ? (
             <video src={mediaURL} controls style={{height:"100%", width:"100%", objectFit:"contain"}} />
           ) : file?.type.startsWith("image") ? (
             <img src={mediaURL} alt="media" className="h-full w-full object-contain rounded-md" />
           ) : (
             <div className="text-white text-sm p-2 text-center">{file?.name}</div>
           )}
           
          <div 
             className="absolute top-[-10px] right-[-10px] cursor-pointer text-white bg-red-600 rounded-full p-1 shadow-md hover:bg-red-700"
             onClick={clearMediaFile}
          >
             <MdOutlineClose size={18} />
          </div>
        </div>
      )}

      <form
        className="w-full flex items-center gap-2 h-[7vh] p-3 bg-slate-900 border-t border-slate-700 text-white relative"
        onSubmit={(e) => e.preventDefault()}
      >
        <label htmlFor="media" className="cursor-pointer text-slate-400 hover:text-blue-400 transition-colors">
          <FaFolderOpen title="Open File" size={22} />
        </label>
        <input
          ref={mediaFile}
          type="file"
          accept="image/*,video/*" // ✅ Allow Videos
          id="media"
          className="hidden"
          onChange={handleMediaBox}
        />
        <input
          type="text"
          className="flex-1 bg-slate-800 rounded-full px-4 py-2 text-sm outline-none text-white border border-slate-700 focus:border-blue-500 transition-colors"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => handleTyping(e)}
        />
        
        {(newMessage?.trim() || file) && !isSendLoading && (
            <button
              className="text-blue-500 hover:text-blue-400 p-2"
              onClick={handleSendMessage}
            >
              <FaPaperPlane title="Send" size={20} />
            </button>
        )}
        {isSendLoading && (
            <div className="p-2">
              <LuLoader title="loading..." fontSize={20} className="animate-spin text-slate-400" />
            </div>
        )}
      </form>
    </>
  );
};

export default MessageSend;