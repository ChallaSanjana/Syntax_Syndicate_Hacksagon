import { Chat, Message } from "../models/Chat.js";

export async function syncMessageToMongo(message, chatId) {
  try {
    const mongoMessage = new Message({
      chat: chatId,
      sender: message.senderId,
      content: message.content,
      messageType: message.messageType || "text",
      readBy: [{ user: message.senderId }],
    });
    await mongoMessage.save();

    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: mongoMessage._id,
      lastActivity: new Date(),
    });
  } catch (error) {
    console.error("[ChatSyncWorker] Failed to sync message to Mongo:", error.message);
  }
}
