import React, { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import {
  setChatLoading,
  setLoading,
  setUserSearchBox,
} from "../../redux/slices/conditionSlice";
import { toast } from "react-toastify";
import ChatShimmer from "../loading/ChatShimmer";
import { addSelectedChat } from "../../redux/slices/myChatSlice";
import socket from "../../socket/socket";
import { getFullImageUrl } from "../../utils/getChatName";

const UserSearch = () => {
  const dispatch = useDispatch();
  const isChatLoading = useSelector(
    (store) => store?.condition?.isChatLoading
  );
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [inputUserName, setInputUserName] = useState("");
  const authUserId = useSelector((store) => store?.auth?._id);

  // Function to Fetch Users
  const getAllUsers = () => {
    dispatch(setChatLoading(true));
    const token = localStorage.getItem("token");
    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/users`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((json) => {
        setUsers(json.data || []);
        // Reset selected users to full list whenever we fetch
        if (!inputUserName) {
            setSelectedUsers(json.data || []);
        } else {
            // If there is a search term, re-filter the new data immediately
            const filtered = (json.data || []).filter((user) => {
                return (
                  user.firstName.toLowerCase().includes(inputUserName?.toLowerCase()) ||
                  user.lastName.toLowerCase().includes(inputUserName?.toLowerCase()) ||
                  user.email.toLowerCase().includes(inputUserName?.toLowerCase())
                );
            });
            setSelectedUsers(filtered);
        }
        dispatch(setChatLoading(false));
      })
      .catch((err) => {
        console.log(err);
        dispatch(setChatLoading(false));
      });
  };

  // Fetch on Mount
  useEffect(() => {
    getAllUsers();
  }, []);

  // Filter Users locally when input changes
  useEffect(() => {
    if (!inputUserName.trim()) {
        setSelectedUsers(users);
        return;
    }
    setSelectedUsers(
      users.filter((user) => {
        return (
          user.firstName.toLowerCase().includes(inputUserName?.toLowerCase()) ||
          user.lastName.toLowerCase().includes(inputUserName?.toLowerCase()) ||
          user.email.toLowerCase().includes(inputUserName?.toLowerCase())
        );
      })
    );
  }, [inputUserName, users]);

  const handleCreateChat = async (userId) => {
    dispatch(setLoading(true));
    const token = localStorage.getItem("token");
    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ userId: userId }),
    })
      .then((res) => res.json())
      .then((json) => {
        dispatch(addSelectedChat(json?.data));
        dispatch(setLoading(false));
        socket.emit("chat created", json?.data, authUserId);
        toast.success("Chat Created");
        dispatch(setUserSearchBox());
      })
      .catch((err) => {
        console.log(err);
        toast.error(err.message);
        dispatch(setLoading(false));
      });
  };

  return (
    <>
      <div className="p-4 w-full h-[80px] flex justify-between items-center border-b border-slate-700 bg-slate-900/50">
        <div className="w-full flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-2">
          
          {/* ✅ FIXED: Added e.preventDefault() to stop page refresh */}
          <FaSearch 
            className="text-slate-400 cursor-pointer hover:text-white transition-colors" 
            title="Click to Refresh List"
            onClick={(e) => { 
                e.preventDefault(); 
                e.stopPropagation();
                getAllUsers(); 
                toast.info("Refreshed user list"); 
            }} 
          />
          
          <input
            type="text"
            placeholder="Search Users..."
            className="w-full bg-transparent outline-none text-slate-200 placeholder-slate-500"
            value={inputUserName}
            onChange={(e) => setInputUserName(e.target.value)}
            autoFocus
          />
        </div>
      </div>

      <div className="flex flex-col w-full px-2 gap-1 py-2 overflow-y-auto custom-scrollbar h-full">
        {selectedUsers.length === 0 && isChatLoading ? (
          <ChatShimmer />
        ) : (
          <>
            {selectedUsers?.length === 0 && (
              <div className="w-full h-full flex justify-center items-center text-slate-500">
                <h1 className="text-sm font-semibold">No users found.</h1>
              </div>
            )}
            {selectedUsers?.map((user) => {
              return (
                <div
                  key={user?._id}
                  className="w-full min-h-[70px] border-b border-slate-800 flex justify-start items-center p-2 gap-3 hover:bg-slate-800/50 cursor-pointer transition-colors rounded-lg"
                  onClick={() => handleCreateChat(user._id)}
                >
                  <img
                    className="h-12 w-12 rounded-full object-cover border border-slate-600"
                    src={getFullImageUrl(user?.image)}
                    alt="user"
                  />
                  
                  <div className="w-full flex flex-col justify-center">
                    <span className="text-slate-200 font-medium capitalize text-sm">
                      {user?.firstName} {user?.lastName}
                    </span>
                    <span className="text-[11px] text-slate-400 line-clamp-1 italic">
                      {user?.bio || "Available"}
                    </span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </>
  );
};

export default UserSearch;