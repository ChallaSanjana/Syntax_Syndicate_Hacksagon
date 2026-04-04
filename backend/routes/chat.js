import express from "express";
import { Chat, Message } from "../models/Chat.js";
import User from "../models/User.js";
import { validateRequest, schemas } from "../middleware/validation.js";
import { io } from "../server.js";
import { addMessageToFirestore, getMessagesFromFirestore } from "../utils/firebaseChat.js";
import { syncMessageToMongo } from "../services/chatSyncWorker.js";
import { sendNotification } from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id,
    })
      .populate("participants", "name profilePicture lastActive")
      .populate("lastMessage")
      .sort({ lastActivity: -1 });

    res.json({ chats });
  } catch (error) {
    console.error("Get chats error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/create", async (req, res) => {
  try {
    const { participantId } = req.body;

    if (!participantId) {
      return res.status(400).json({ message: "Participant ID is required" });
    }

    if (participantId === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot create chat with yourself" });
    }

    let chat = await Chat.findOne({
      participants: { $all: [req.user._id, participantId] },
      isGroupChat: false,
    }).populate("participants", "name profilePicture lastActive");

    if (!chat) {
      chat = new Chat({
        participants: [req.user._id, participantId],
        isGroupChat: false,
      });

      await chat.save();
      await chat.populate("participants", "name profilePicture lastActive");
    }

    res.json({ chat });
  } catch (error) {
    console.error("Create chat error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:chatId/messages", async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const chat = await Chat.findById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const isParticipant = chat.participants.some(
      (participant) => participant.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: "Access denied" });
    }

    const rawMessages = await getMessagesFromFirestore(
      req.params.chatId,
      parseInt(limit)
    );

    const senderIds = [...new Set(rawMessages.map((message) => message.senderId))];
    const users = await User.find({ _id: { $in: senderIds } }).select(
      "name profilePicture"
    );
    const userMap = new Map(users.map((user) => [user._id.toString(), user]));

    const messages = rawMessages.map((message) => ({
      _id: message._id,
      chat: message.chat,
      sender: userMap.get(message.senderId)?.toObject
        ? userMap.get(message.senderId)
        : { _id: message.senderId, name: "Unknown User" },
      content: message.content,
      messageType: message.messageType,
      createdAt: message.createdAt,
      readBy: message.readBy || [],
      edited: message.edited,
      editedAt: message.editedAt,
    }));

    res.json({
      messages,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: messages.length,
      },
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post(
  "/:chatId/messages",
  validateRequest(schemas.sendMessage),
  async (req, res) => {
    try {
      const { content, messageType = "text" } = req.body;
      const { chatId } = req.params;

      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
      }

      const isParticipant = chat.participants.some(
        (participant) => participant.toString() === req.user._id.toString()
      );
      if (!isParticipant) {
        return res.status(403).json({ message: "Access denied" });
      }

      let fbMessage;
      try {
        fbMessage = await addMessageToFirestore(chatId, {
          senderId: req.user._id.toString(),
          content,
          messageType,
        });
      } catch (error) {
        if (error.message === "FIREBASE_NOT_INITIALIZED") {
          return res.status(503).json({ message: "Realtime messaging not configured" });
        }
        throw error;
      }

      const sender = await User.findById(req.user._id).select("name profilePicture");
      const apiMessage = {
        _id: fbMessage._id,
        chat: chatId,
        sender,
        content,
        messageType,
        createdAt: fbMessage.createdAt,
        readBy: fbMessage.readBy,
        edited: false,
        editedAt: null,
      };

      setImmediate(() => {
        syncMessageToMongo(fbMessage, chatId);
      });

      const otherParticipants = chat.participants.filter(
        (participantId) => participantId.toString() !== req.user._id.toString()
      );

      for (const participantId of otherParticipants) {
        io.to(`user_${participantId}`).emit("new_message", { chatId, message: apiMessage });

        await sendNotification({
          recipient: participantId,
          sender: req.user._id,
          type: "message_received",
          title: "New message",
          message: `${req.user.name} sent you a message`,
          relatedItem: { itemType: "chat", itemId: chatId },
          actionUrl: "/chat",
        });
      }

      io.to(`chat_${chatId}`).emit("new_message", { chatId, message: apiMessage });

      res.status(201).json({ message: apiMessage });
    } catch (error) {
      console.error("Send message error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.post("/:chatId/read", async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const isParticipant = chat.participants.some(
      (participant) => participant.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: "Access denied" });
    }

    await Message.updateMany(
      {
        chat: chatId,
        "readBy.user": { $ne: req.user._id },
      },
      {
        $push: { readBy: { user: req.user._id, readAt: new Date() } },
      }
    );

    res.json({ message: "Messages marked as read" });
  } catch (error) {
    console.error("Mark read error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
