import jwt from "jsonwebtoken";
import { Chat } from "../models/Chat.js";

export const setupSocketHandlers = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userType = decoded.userType;
      next();
    } catch (error) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User ${socket.userId} connected`);

    socket.join(`user_${socket.userId}`);

    socket.on("join_chat", async (chatId) => {
      try {
        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit("error", { message: "Chat not found" });
          return;
        }

        const isParticipant = chat.participants.some(
          (participant) => participant.toString() === socket.userId
        );

        if (!isParticipant) {
          socket.emit("error", { message: "Access denied" });
          return;
        }

        socket.join(`chat_${chatId}`);
        socket.emit("joined_chat", { chatId });
      } catch (error) {
        socket.emit("error", { message: "Failed to join chat" });
      }
    });

    socket.on("leave_chat", (chatId) => {
      socket.leave(`chat_${chatId}`);
      socket.emit("left_chat", { chatId });
    });

    socket.on("typing_start", ({ chatId }) => {
      socket.to(`chat_${chatId}`).emit("user_typing", {
        userId: socket.userId,
        chatId,
      });
    });

    socket.on("typing_stop", ({ chatId }) => {
      socket.to(`chat_${chatId}`).emit("user_stop_typing", {
        userId: socket.userId,
        chatId,
      });
    });

    socket.on("message_delivered", ({ messageId, senderId }) => {
      socket.to(`user_${senderId}`).emit("message_status_update", {
        messageId,
        status: "delivered",
      });
    });

    socket.on("update_status", (status) => {
      socket.broadcast.emit("user_status_update", {
        userId: socket.userId,
        status,
        lastSeen: new Date(),
      });
    });

    socket.on("disconnect", () => {
      socket.broadcast.emit("user_status_update", {
        userId: socket.userId,
        status: "offline",
        lastSeen: new Date(),
      });
    });

    socket.on("error", (error) => {
      console.error("Socket error:", error);
      socket.emit("error", { message: "Socket connection error" });
    });
  });
};
