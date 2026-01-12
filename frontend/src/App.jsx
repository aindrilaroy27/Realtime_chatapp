import React, { useEffect, useState } from "react";
import { createBrowserRouter, Outlet, RouterProvider, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import Welcome from "./pages/Welcome"; // ✅ Import Welcome
import Error from "./pages/Error";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Provider, useSelector } from "react-redux";
import store from "./redux/store";
import ProfileDetail from "./components/ProfileDetail";
import Loading from "./components/loading/Loading";
import GroupChatBox from "./components/chatComponents/GroupChatBox";
import NotificationBox from "./components/NotificationBox";
import Status from "./components/status/Status";
import StatusCreate from "./components/status/StatusCreate";
import StatusView from "./components/status/StatusView";

const Applayout = () => {
  const [toastPosition, setToastPosition] = useState("bottom-left");
  const isProfileDetails = useSelector((store) => store.condition.isProfileDetail);
  const isGroupChatBox = useSelector((store) => store.condition.isGroupChatBox);
  const isNotificationBox = useSelector((store) => store.condition.isNotificationBox);
  const isLoading = useSelector((store) => store.condition.isLoading);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 600) setToastPosition("bottom-left");
      else setToastPosition("top-left");
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div>
      <ToastContainer position={toastPosition} autoClose={3000} theme="dark" limit={3} toastStyle={{ border: "1px solid #dadadaaa", textTransform: "capitalize" }} />
      <Header />
      <div className="h-16 md:h-20"></div>
      <div className="min-h-[85vh] p-0 bg-[#0f172a]"> 
        <Outlet />
        {isProfileDetails && <ProfileDetail />}
        {isGroupChatBox && <GroupChatBox />}
        {isNotificationBox && <NotificationBox />}
      </div>
      {isLoading && <Loading />}
      <Footer />
    </div>
  );
};

const routers = createBrowserRouter([
  {
    path: "/",
    element: <Applayout />,
    children: [
      // ✅ THIS LINE makes Welcome page open automatically at localhost:5173/
      { path: "/", element: <Welcome /> }, 
      
      
      
      { path: "/signup", element: <SignUp /> },
      
      { path: "/signin", element: <SignIn /> },
       // ✅ This is where the Chat Dashboard lives now
      { path: "/chats", element: <Home /> },    
      { path: "/status", element: <Status /> },
      { path: "/status-create", element: <StatusCreate /> },
      { path: "/status-view", element: <StatusView /> },
      { path: "*", element: <Error /> },
    ],
    errorElement: <Error />,
  },
]);

function App() {
  return (
    <Provider store={store}>
      <RouterProvider router={routers} />
    </Provider>
  );
}

export default App;