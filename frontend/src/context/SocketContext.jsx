import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [notifications, setNotifications] = useState([]);
  const { user, token } = useAuth();

  const hasConnectedRef = useRef(false);

  useEffect(() => {
    if (!user || !token) {
      if (socket) {
        socket.disconnect();
      }
      setSocket(null);
      setOnlineUsers(new Set());
      setNotifications([]);
      hasConnectedRef.current = false;
      return;
    }

    if (hasConnectedRef.current) {
      return;
    }

    hasConnectedRef.current = true;

    const rawApiUrl = import.meta.env.VITE_API_URL;
    const socketUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (rawApiUrl
        ? rawApiUrl.replace(/\/?api\/?$/, "")
        : typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:5000");

    const socketInstance = io(socketUrl, {
      auth: { token },
      transports: ["websocket"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    setSocket(socketInstance);

    socketInstance.on("new_notification", (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      toast.success(notification.title, { duration: 4000 });
    });

    socketInstance.on("user_status_update", ({ userId, status }) => {
      if (status === "online") {
        setOnlineUsers((prev) => new Set(prev).add(userId));
      } else {
        setOnlineUsers((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
      }
    });

    socketInstance.on("error", (error) => {
      console.error("Socket error:", error);
    });

    return () => {
      hasConnectedRef.current = false;
      socketInstance.disconnect();
      setSocket(null);
      setOnlineUsers(new Set());
    };
  }, [user, token]);

  const joinChat = (chatId) => {
    if (socket) {
      socket.emit("join_chat", chatId);
    }
  };

  const leaveChat = (chatId) => {
    if (socket) {
      socket.emit("leave_chat", chatId);
    }
  };

  const startTyping = (chatId) => {
    if (socket) {
      socket.emit("typing_start", { chatId });
    }
  };

  const stopTyping = (chatId) => {
    if (socket) {
      socket.emit("typing_stop", { chatId });
    }
  };

  const isUserOnline = (userId) => onlineUsers.has(userId);

  const value = {
    socket,
    notifications,
    joinChat,
    leaveChat,
    startTyping,
    stopTyping,
    isUserOnline,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};
