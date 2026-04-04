import { firebaseAdmin } from "../config/firebase.js";

let db = null;
try {
  if (firebaseAdmin?.apps?.length) {
    db = firebaseAdmin.firestore();
  }
} catch (error) {
  console.warn("[firebaseChat] Firestore not initialized:", error.message);
}

const CHATS_COLLECTION = "chats";

export async function addMessageToFirestore(chatId, data) {
  if (!db) {
    throw new Error("FIREBASE_NOT_INITIALIZED");
  }

  const { senderId, content, messageType = "text" } = data;
  const FieldValue = firebaseAdmin.firestore.FieldValue;
  const createdAt = Date.now();

  const messageRef = db
    .collection(CHATS_COLLECTION)
    .doc(chatId)
    .collection("messages")
    .doc();

  await messageRef.set({
    senderId,
    content,
    messageType,
    createdAt,
    readBy: [],
    edited: false,
    editedAt: null,
  });

  const initialRead = { userId: senderId, readAt: new Date().toISOString() };
  await messageRef.update({ readBy: FieldValue.arrayUnion(initialRead) });

  return {
    _id: messageRef.id,
    chat: chatId,
    senderId,
    content,
    messageType,
    createdAt: new Date(createdAt).toISOString(),
    readBy: [initialRead],
    edited: false,
    editedAt: null,
  };
}

export async function getMessagesFromFirestore(chatId, limit = 50) {
  if (!db) {
    return [];
  }

  const snapshot = await db
    .collection(CHATS_COLLECTION)
    .doc(chatId)
    .collection("messages")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  const messages = [];
  snapshot.forEach((doc) => {
    const data = doc.data();

    let createdAtIso;
    if (data.createdAt instanceof Date) {
      createdAtIso = data.createdAt.toISOString();
    } else if (data.createdAt && typeof data.createdAt.toDate === "function") {
      createdAtIso = data.createdAt.toDate().toISOString();
    } else if (typeof data.createdAt === "number") {
      createdAtIso = new Date(data.createdAt).toISOString();
    } else {
      createdAtIso = new Date().toISOString();
    }

    messages.push({
      _id: doc.id,
      chat: chatId,
      senderId: data.senderId,
      content: data.content,
      messageType: data.messageType || "text",
      createdAt: createdAtIso,
      readBy: data.readBy || [],
      edited: !!data.edited,
      editedAt: data.editedAt
        ? typeof data.editedAt.toDate === "function"
          ? data.editedAt.toDate().toISOString()
          : data.editedAt
        : null,
    });
  });

  return messages.reverse();
}
