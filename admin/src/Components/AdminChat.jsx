
import React, { useEffect, useState, useRef, useContext } from "react";
import io from "socket.io-client";
import { MyContext } from "../App";
import { IoSend, IoArrowBack, IoChatbubbleEllipses } from "react-icons/io5";

const SOCKET_URL = "https://api.inabazar.com";
const PRIMARY = "#FC8934";

export default function AdminChat() {
  const context = useContext(MyContext);

  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const notifyAudioRef = useRef(null);

  // Load token
  useEffect(() => {
    const savedToken = localStorage.getItem("accesstoken");
    if (savedToken) setToken(savedToken);
  }, []);

  // Fetch customers and calculate unread messages
  const fetchCustomers = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${SOCKET_URL}/chat/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        const map = {};
        let totalUnread = 0;

        (data.chats || []).forEach((chat) => {
          if (!map[chat.customerId]) {
            map[chat.customerId] = {
              _id: chat.customerId,
              name: chat.customerName,
              mobile: chat.mobile,
              unreadCount: 0,
              lastMessage: chat.message,
              lastMessageTime: chat.createdAt,
            };
          }

          if (chat.from === "customer" && chat.read === false) {
            map[chat.customerId].unreadCount += 1;
            totalUnread += 1;
          }

          map[chat.customerId].lastMessage = chat.message;
          map[chat.customerId].lastMessageTime = chat.createdAt;
        });

        const customerList = Object.values(map).sort(
          (a, b) =>
            new Date(b.lastMessageTime || 0) -
            new Date(a.lastMessageTime || 0)
        );

        setCustomers(customerList);

        // Sidebar notification count
        context.setChatUnreadCount(totalUnread);
      }
    } catch (error) {
      console.error("Customer fetch error:", error);
    }
  };

  useEffect(() => {
    if (!token) return;

    fetchCustomers();

    // Refresh unread count periodically
    const interval = setInterval(fetchCustomers, 3000);

    return () => clearInterval(interval);
  }, [token]);

  // Socket connection
  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join", "admin");

      if (selectedCustomer?._id) {
        socket.emit("join", selectedCustomer._id);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  // Listen for new messages
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleNewMessage = async (chat) => {
      if (chat.from === "admin") return;

      const isActive =
        selectedCustomer?._id === chat.customerId;

      // Notification sound
      notifyAudioRef.current?.play().catch(() => {});

      if (isActive) {
        setMessages((prev) => [...prev, chat]);

        try {
          await fetch(`${SOCKET_URL}/chat/read/${chat.customerId}`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        } catch (error) {
          console.error("Read message error:", error);
        }
      }

      // Recalculate total unread count
      fetchCustomers();
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [selectedCustomer, token]);

  // Select customer
  const selectCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setMessages([]);
    setLoading(true);

    try {
      socketRef.current?.emit("join", customer._id);

      const res = await fetch(
        `${SOCKET_URL}/chat/customer/${customer._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (data.success) {
        setMessages(data.chats || []);
      }

      // Mark messages as read
      await fetch(`${SOCKET_URL}/chat/read/${customer._id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Update Sidebar badge
      await fetchCustomers();

    } catch (error) {
      console.error("Select customer error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Send message
  const sendText = () => {
    if (!msg.trim() || !selectedCustomer || !socketRef.current) return;

    const chatData = {
      customerId: selectedCustomer._id,
      customerName: selectedCustomer.name,
      from: "admin",
      type: "text",
      message: msg.trim(),
      createdAt: new Date(),
    };

    socketRef.current.emit("sendMessage", chatData);

    setMessages((prev) => [...prev, chatData]);
    setMsg("");
  };

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Date format
  const formatDateTime = (date) => {
    if (!date) return "";

    const d = new Date(date);

    if (isNaN(d.getTime())) return "";

    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="h-[calc(100dvh-80px)] min-h-[450px] flex bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm">

      <audio ref={notifyAudioRef} src="/notification.mp3" />

      {/* CUSTOMER SIDEBAR */}
      <aside
        className={`w-full md:w-[320px] lg:w-[350px] shrink-0
        bg-white border-r border-gray-200 flex flex-col
        ${selectedCustomer ? "hidden md:flex" : "flex"}`}
      >
        {/* Header */}
        <div className="px-5 py-5 border-b flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Messages
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Customer conversations
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50 text-[#FC8934]">
            <IoChatbubbleEllipses size={22} />
          </div>
        </div>

        {/* Customer list */}
        <div className="flex-1 overflow-y-auto">

          {customers.length === 0 ? (
            <div className="text-center py-16 px-5">
              <IoChatbubbleEllipses
                size={38}
                className="mx-auto text-gray-300 mb-3"
              />
              <p className="text-sm text-gray-500">
                No conversations yet
              </p>
            </div>
          ) : (
            customers.map((customer) => (
              <div
                key={customer._id}
                onClick={() => selectCustomer(customer)}
                className={`px-4 py-4 flex items-center gap-3 cursor-pointer
                border-b border-gray-100 transition
                ${
                  selectedCustomer?._id === customer._id
                    ? "bg-orange-50"
                    : "hover:bg-gray-50"
                }`}
              >
                {/* Avatar */}
                <div className="w-11 h-11 shrink-0 rounded-full bg-orange-100 text-[#FC8934] flex items-center justify-center font-bold text-lg">
                  {customer.name?.charAt(0)?.toUpperCase() || "C"}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center gap-2">
                    <h3 className="font-semibold text-sm text-gray-800 truncate">
                      {customer.name || "Customer"}
                    </h3>

                    {customer.unreadCount > 0 && (
                      <span className="min-w-[21px] h-[21px] px-1 rounded-full bg-[#FC8934] text-white text-[10px] font-bold flex items-center justify-center">
                        {customer.unreadCount}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-400 mt-1 truncate">
                    {customer.lastMessage || "Start conversation"}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* CHAT AREA */}
      <section
        className={`flex-1 min-w-0 flex flex-col bg-[#F7F7F7]
        ${selectedCustomer ? "flex" : "hidden md:flex"}`}
      >

        {/* Chat Header */}
        <div className="h-[70px] shrink-0 bg-white border-b border-gray-200 px-4 flex items-center gap-3">

          {selectedCustomer && (
            <button
              className="md:hidden text-gray-600"
              onClick={() => setSelectedCustomer(null)}
            >
              <IoArrowBack size={22} />
            </button>
          )}

          <div className="w-10 h-10 rounded-full bg-orange-100 text-[#FC8934] flex items-center justify-center font-bold">
            {selectedCustomer?.name?.charAt(0)?.toUpperCase() || "C"}
          </div>

          <div>
            <h3 className="font-bold text-sm text-gray-800">
              {selectedCustomer?.name || "Select a conversation"}
            </h3>

            <p className="text-xs text-gray-400">
              {selectedCustomer?.mobile || "InaBazar Customer Support"}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">

          {!selectedCustomer ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-orange-50 text-[#FC8934] flex items-center justify-center mb-4">
                <IoChatbubbleEllipses size={38} />
              </div>

              <h3 className="text-lg font-bold text-gray-700">
                Welcome to Admin Chat
              </h3>

              <p className="text-sm text-gray-400 mt-2">
                Select a customer to start chatting.
              </p>
            </div>
          ) : loading ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">
              Loading messages...
            </div>
          ) : (
            messages.map((m, idx) => {
              // Admin messages on right
              const isMe = m.from === "admin";

              return (
                <div
                  key={m._id || idx}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] sm:max-w-[70%] px-4 py-3 shadow-sm
                    ${
                      isMe
                        ? "bg-[#FC8934] text-white rounded-2xl rounded-br-sm"
                        : "bg-white text-gray-700 rounded-2xl rounded-bl-sm"
                    }`}
                  >
                    <p className="text-sm leading-6 break-words">
                      {m.message}
                    </p>

                    <p
                      className={`text-[10px] mt-2 text-right ${
                        isMe ? "text-white/75" : "text-gray-400"
                      }`}
                    >
                      {formatDateTime(m.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        {selectedCustomer && (
          <div className="bg-white border-t border-gray-200 p-3 sm:p-4 shrink-0">
            <div className="flex items-center gap-2 bg-gray-100 rounded-full p-1.5">

              <input
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendText()}
                placeholder="Write a message..."
                className="flex-1 min-w-0 bg-transparent outline-none border-none px-4 py-2 text-sm"
              />

              <button
                onClick={sendText}
                disabled={!msg.trim()}
                className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white bg-[#FC8934] hover:bg-orange-600 disabled:opacity-40 transition"
              >
                <IoSend size={18} />
              </button>

            </div>
          </div>
        )}
      </section>
    </div>
  );
}
