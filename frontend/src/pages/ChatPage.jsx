import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, Plus, Search, Send } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { api } from "../services/api";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import Modal from "../components/ui/Modal";

const ChatPage = () => {
  const { user } = useAuth();
  const { socket, joinChat, leaveChat, startTyping, stopTyping, isUserOnline } =
    useSocket();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef(null);

  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatUser, setNewChatUser] = useState("");
  const [typingUsers, setTypingUsers] = useState(new Set());

  const { data: chatsData, isLoading: chatsLoading } = useQuery(
    "chats",
    api.chat.getChats
  );

  const { data: messagesData, isLoading: messagesLoading } = useQuery(
    ["messages", selectedChat?._id],
    () => api.chat.getMessages(selectedChat._id, { page: 1, limit: 50 }),
    { enabled: !!selectedChat }
  );

  const { data: usersData, isLoading: usersLoading } = useQuery(
    ["searchUsers", newChatUser],
    () => api.users.searchUsers({ q: newChatUser, page: 1, limit: 10 }),
    { enabled: newChatUser.length > 2 }
  );

  const chats = chatsData?.data?.chats || [];
  const messages = messagesData?.data?.messages || [];
  const searchUsers = usersData?.data?.users || [];

  const sendMessageMutation = useMutation(
    (data) => api.chat.sendMessage(selectedChat._id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["messages", selectedChat._id]);
        queryClient.invalidateQueries("chats");
        setMessage("");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to send message");
      },
    }
  );

  const createChatMutation = useMutation(
    (participantId) => api.chat.createChat({ participantId }),
    {
      onSuccess: (response) => {
        queryClient.invalidateQueries("chats");
        setSelectedChat(response.data.chat);
        setShowNewChatModal(false);
        setNewChatUser("");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to create chat");
      },
    }
  );

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleNewMessage = ({ chatId, message: incomingMessage }) => {
      if (selectedChat?._id === chatId) {
        queryClient.setQueryData(["messages", chatId], (old) => {
          if (!old || !old.data) {
            return old;
          }
          const exists = old.data.messages.some((m) => m._id === incomingMessage._id);
          if (exists) {
            return old;
          }
          return {
            ...old,
            data: {
              ...old.data,
              messages: [...old.data.messages, incomingMessage],
            },
          };
        });
      }
      queryClient.invalidateQueries("chats");
    };

    const handleTyping = ({ userId, chatId }) => {
      if (selectedChat?._id === chatId) {
        setTypingUsers((prev) => new Set(prev).add(userId));
      }
    };

    const handleStopTyping = ({ userId, chatId }) => {
      if (selectedChat?._id === chatId) {
        setTypingUsers((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
      }
    };

    socket.on("new_message", handleNewMessage);
    socket.on("user_typing", handleTyping);
    socket.on("user_stop_typing", handleStopTyping);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("user_typing", handleTyping);
      socket.off("user_stop_typing", handleStopTyping);
    };
  }, [socket, selectedChat, queryClient]);

  useEffect(() => {
    if (!selectedChat) {
      return;
    }
    joinChat(selectedChat._id);
    return () => leaveChat(selectedChat._id);
  }, [selectedChat, joinChat, leaveChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!message || !selectedChat) {
      return;
    }

    startTyping(selectedChat._id);
    const timer = setTimeout(() => stopTyping(selectedChat._id), 1000);
    return () => clearTimeout(timer);
  }, [message, selectedChat, startTyping, stopTyping]);

  const handleSendMessage = (event) => {
    event.preventDefault();
    if (!message.trim() || !selectedChat) {
      return;
    }
    sendMessageMutation.mutate({ content: message.trim() });
  };

  const getOtherParticipant = (chat) =>
    chat.participants.find((participant) => participant._id !== user._id);

  const filteredChats = chats.filter((chat) => {
    const other = getOtherParticipant(chat);
    return other?.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="h-screen overflow-hidden">
      <div className="h-full bg-gray-50 flex pt-16">
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
              <Button size="sm" onClick={() => setShowNewChatModal(true)}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <Input
              placeholder="Search conversations..."
              icon={<Search className="w-4 h-4" />}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="flex-1 overflow-y-auto">
            {chatsLoading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : filteredChats.length > 0 ? (
              filteredChats.map((chat) => {
                const other = getOtherParticipant(chat);
                const online = isUserOnline(other?._id);

                return (
                  <button
                    key={chat._id}
                    type="button"
                    onClick={() => setSelectedChat(chat)}
                    className={`w-full p-4 text-left border-b border-gray-100 transition-colors ${
                      selectedChat?._id === chat._id ? "bg-primary-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center">
                      <div className="relative">
                        <img
                          src={
                            other?.profilePicture ||
                            `https://ui-avatars.com/api/?name=${other?.name}&background=667eea&color=fff`
                          }
                          alt={other?.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        {online && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                        )}
                      </div>
                      <div className="ml-3 flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {other?.name}
                        </p>
                        {chat.lastMessage?.content && (
                          <p className="text-sm text-gray-600 truncate mt-1">
                            {chat.lastMessage.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <MessageSquare className="w-12 h-12 text-gray-400 mb-3" />
                <p className="text-gray-500 text-center">No conversations yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          {selectedChat ? (
            <>
              <div className="bg-white border-b border-gray-200 p-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {getOtherParticipant(selectedChat)?.name}
                </h2>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messagesLoading ? (
                  <div className="flex justify-center py-8">
                    <LoadingSpinner />
                  </div>
                ) : messages.length > 0 ? (
                  messages.map((item) => {
                    const isOwn =
                      (item.sender?._id || item.senderId) === user._id;
                    return (
                      <div
                        key={item._id}
                        className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs px-4 py-2 rounded-lg ${
                            isOwn
                              ? "bg-primary-600 text-white"
                              : "bg-gray-200 text-gray-900"
                          }`}
                        >
                          <p className="text-sm">{item.content}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex justify-center py-12 text-gray-500">
                    No messages yet
                  </div>
                )}

                {typingUsers.size > 0 && (
                  <div className="text-sm text-gray-500">Someone is typing...</div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <div className="bg-white border-t border-gray-200 p-4">
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                  <Input
                    placeholder="Type a message..."
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                  />
                  <Button type="submit" disabled={!message.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center px-4">
              <div>
                <MessageSquare className="w-14 h-14 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </div>

        <Modal
          isOpen={showNewChatModal}
          onClose={() => {
            setShowNewChatModal(false);
            setNewChatUser("");
          }}
          title="Start New Conversation"
          size="md"
        >
          <div className="space-y-3">
            <Input
              placeholder="Search users..."
              value={newChatUser}
              onChange={(event) => setNewChatUser(event.target.value)}
            />

            {usersLoading && newChatUser.length > 2 && (
              <div className="flex justify-center py-4">
                <LoadingSpinner />
              </div>
            )}

            {searchUsers
              .filter((searchUser) => searchUser._id !== user._id)
              .map((searchUser) => (
                <button
                  key={searchUser._id}
                  type="button"
                  onClick={() => createChatMutation.mutate(searchUser._id)}
                  className="w-full p-3 text-left hover:bg-gray-50 rounded-lg"
                >
                  <p className="font-medium text-gray-900">{searchUser.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{searchUser.userType}</p>
                </button>
              ))}
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default ChatPage;
