
import { useEffect, useState, useRef, useContext } from "react";
import { MyContext } from "../App";
import io from "socket.io-client";
import {
  IoClose,
  IoChatbubbleEllipses,
  IoSend,
  IoHeadset,
  IoCheckmarkDone,
  IoShieldCheckmark,
} from "react-icons/io5";

const SOCKET_URL = "https://api.inabazar.com";

export default function CustomerChat({ user }) {
  const context = useContext(MyContext);

  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(0);
  const [chatHeight, setChatHeight] = useState(
    typeof window !== "undefined" ? window.innerHeight * 0.75 : 550
  );

  const messagesEndRef = useRef(null);
  const chatBoxRef = useRef(null);
  const notifyAudioRef = useRef(null);
  const socketRef = useRef(null);
  const openRef = useRef(open);

  const token = localStorage.getItem("accesstoken");

  const PRIMARY = "#FC8934";

  const ADMIN_IMAGE =
    "https://cdn-icons-png.flaticon.com/512/1995/1995550.png";

  const USER_IMAGE = "https://i.pravatar.cc/100";

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  /* ================= NOTIFICATION ================= */

  useEffect(() => {
    if (!("Notification" in window)) return;

    if (Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  /* ================= SOCKET CONNECTION ================= */

  useEffect(() => {
    if (!user?._id) return;

    const newSocket = io(SOCKET_URL);
    socketRef.current = newSocket;

    newSocket.on("connect", () => {
      newSocket.emit("join", user._id);
    });

    newSocket.on("newMessage", (chat) => {
      setMessages((prev) => [...prev, chat]);

      if (!openRef.current) {
        setHasUnread((prev) => prev + 1);
      }

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({
          behavior: "smooth",
        });
      }, 100);

      if (chat.from === "admin") {
        notifyAudioRef.current?.play()?.catch(() => {});

        if (
          !openRef.current &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          new Notification("New message from InaBazar", {
            body: chat.message,
            icon: "/notification-icon.png",
          });
        }
      }
    });

    return () => {
      newSocket.disconnect();
      socketRef.current = null;
    };
  }, [user?._id]);

  /* ================= FETCH CHATS ================= */

  useEffect(() => {
    if (!user?._id || !open) return;

    const controller = new AbortController();

    const fetchChats = async () => {
      try {
        const res = await fetch(
          `https://api.inabazar.com/chat/customer/${user._id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await res.json();

        if (data?.success) {
          setMessages(data.chats || []);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Chat loading error:", error);
        }
      }
    };

    fetchChats();

    return () => controller.abort();
  }, [user?._id, open, token]);

  /* ================= AUTO SCROLL ================= */

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  useEffect(() => {
    if (open) scrollToBottom();
  }, [messages, open]);

  /* ================= OPEN CHAT ================= */

  const handleOpenChat = () => {
    if (!user?._id || !token) {
      context.openAlertBox("error", "চ্যাট করতে হলে আগে লগইন করুন");
      context.setOpenLoginPanel(true);
      return;
    }

    setOpen(true);
    setHasUnread(0);
  };

  /* ================= SEND MESSAGE ================= */

  const sendText = () => {
    const message = msg.trim();

    if (!message || !socketRef.current?.connected) return;

    const chatData = {
      customerId: user._id,
      customerName: user.name,
      mobile: user.mobile,
      from: "customer",
      type: "text",
      message,
      createdAt: new Date(),
    };

    socketRef.current.emit("sendMessage", chatData);

    setMsg("");
    scrollToBottom();
  };

  /* ================= OUTSIDE CLICK ================= */

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e) => {
      if (
        chatBoxRef.current &&
        !chatBoxRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [open]);

  /* ================= MOBILE HEIGHT ================= */

  useEffect(() => {
    const adjustHeight = () => {
      const vh = window.visualViewport?.height || window.innerHeight;
      setChatHeight(vh * 0.8);
    };

    window.visualViewport?.addEventListener("resize", adjustHeight);
    window.addEventListener("resize", adjustHeight);

    return () => {
      window.visualViewport?.removeEventListener("resize", adjustHeight);
      window.removeEventListener("resize", adjustHeight);
    };
  }, []);

  /* ================= DATE FORMAT ================= */

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* ================= GROUP MESSAGES ================= */

  const groupedMessages = messages.reduce((acc, message) => {
    const date = formatDate(message.createdAt || new Date());

    if (!acc[date]) acc[date] = [];

    acc[date].push(message);

    return acc;
  }, {});

  const isOnlyEmoji = (text) =>
    /^[\p{Emoji}\p{Emoji_Component}\s]+$/u.test(text.trim());

  return (
    <>
      <audio ref={notifyAudioRef} src="/notification.mp3" />

      {/* FLOATING CHAT BUTTON */}

      <button
        onClick={handleOpenChat}
        aria-label="Open live chat"
        className="fixed bottom-16 right-5 z-[100] flex h-[60px] w-[60px] items-center justify-center rounded-full text-white shadow-[0_8px_30px_rgba(252,137,52,0.4)] transition-all duration-300 hover:scale-110 active:scale-95 md:bottom-8 md:right-8 md:h-[65px] md:w-[65px]"
        style={{
          background: "linear-gradient(135deg,#FC8934,#F36B19)",
        }}
      >
        <IoChatbubbleEllipses className="text-[30px]" />

        {hasUnread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[11px] font-bold text-white">
            {hasUnread > 99 ? "99+" : hasUnread}
          </span>
        )}

        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-orange-400 opacity-20" />
      </button>

      {/* CHAT WINDOW */}

      {open && (
        <div
          ref={chatBoxRef}
          className="fixed bottom-4 right-3 z-[110] flex w-[calc(100vw-24px)] max-w-[390px] flex-col overflow-hidden rounded-[22px] border border-gray-100 bg-white shadow-[0_15px_60px_rgba(0,0,0,0.18)] sm:right-6 md:bottom-24 md:right-8"
          style={{
            height: `${Math.min(chatHeight, 650)}px`,
            maxHeight: "calc(100dvh - 30px)",
          }}
        >

          {/* HEADER */}

          <div
            className="relative flex items-center justify-between overflow-hidden px-4 py-4 text-white"
            style={{
              background: "linear-gradient(135deg,#FC8934,#F36B19)",
            }}
          >
            <div className="absolute -right-8 -top-12 h-32 w-32 rounded-full border-[18px] border-white/10" />

            <div className="relative flex items-center gap-3">
              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-white/70 bg-white">
                  <img
                    src={ADMIN_IMAGE}
                    alt="Customer Support"
                    className="h-full w-full object-cover"
                  />
                </div>

                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-400" />
              </div>

              <div>
                <h3 className="text-[15px] font-bold">
                  InaBazar Support
                </h3>

                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-300" />
                  Online • We're here to help
                </div>
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-xl transition hover:bg-white/25"
            >
              <IoClose />
            </button>
          </div>

          {/* SUPPORT INFO */}

          <div className="flex items-center gap-2 border-b border-orange-100 bg-orange-50/70 px-4 py-2.5">
            <IoShieldCheckmark className="text-base text-[#FC8934]" />

            <p className="text-[11px] font-medium text-gray-600">
              Welcome to InaBazar Customer Support
            </p>
          </div>

          {/* MESSAGE AREA */}

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F8FA] px-3 py-4 sm:px-4">

            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center px-5 text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100">
                  <IoHeadset className="text-4xl text-[#FC8934]" />
                </div>

                <h3 className="text-lg font-bold text-gray-800">
                  Hello, {user?.name?.split(" ")[0] || "Welcome"}!
                </h3>

                <p className="mt-2 max-w-[240px] text-sm leading-6 text-gray-500">
                  How can we help you today? Send us a message and our team will assist you.
                </p>

                <span className="mt-5 rounded-full bg-white px-4 py-2 text-[11px] font-medium text-gray-500 shadow-sm">
                  <span className="mr-1 text-green-500">●</span>
                  Customer support is available
                </span>
              </div>
            )}

            {Object.keys(groupedMessages).map((date) => (
              <div key={date}>

                {/* DATE SEPARATOR */}

                <div className="my-4 flex justify-center">
                  <span className="rounded-full border border-gray-100 bg-white px-3 py-1 text-[10px] font-semibold text-gray-500 shadow-sm">
                    {date}
                  </span>
                </div>

                {groupedMessages[date].map((m, idx) => {
                  const isMe = m.from === "customer";
                  const onlyEmoji = isOnlyEmoji(m.message || "");

                  return (
                    <div
                      key={m._id || `${date}-${idx}`}
                      className={`mb-3 flex items-end gap-2 ${
                        isMe ? "justify-end" : "justify-start"
                      }`}
                    >

                      {!isMe && (
                        <div className="h-7 w-7 flex-shrink-0 overflow-hidden rounded-full border border-gray-200 bg-white">
                          <img
                            src={ADMIN_IMAGE}
                            alt="Admin"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}

                      <div
                        className={`flex max-w-[78%] flex-col ${
                          isMe ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`break-words ${
                            onlyEmoji
                              ? "bg-transparent px-0 py-1 text-[36px]"
                              : isMe
                              ? "rounded-2xl rounded-br-md bg-[#FC8934] px-3.5 py-2.5 text-white shadow-sm"
                              : "rounded-2xl rounded-bl-md border border-gray-100 bg-white px-3.5 py-2.5 text-gray-700 shadow-sm"
                          }`}
                        >
                          <p className="whitespace-pre-wrap text-[13px] leading-[1.6]">
                            {m.message}
                          </p>
                        </div>

                        <div className="mt-1 flex items-center gap-1 px-1">
                          <span className="text-[9px] font-medium text-gray-400">
                            {formatTime(m.createdAt || new Date())}
                          </span>

                          {isMe && (
                            <IoCheckmarkDone className="text-sm text-[#FC8934]" />
                          )}
                        </div>
                      </div>

                      {isMe && (
                        <div className="h-7 w-7 flex-shrink-0 overflow-hidden rounded-full border border-gray-200 bg-white">
                          <img
                            src={user?.avatar || USER_IMAGE}
                            alt="You"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>

          {/* MESSAGE INPUT */}

          <div className="border-t border-gray-100 bg-white p-3">

            <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 p-1.5 transition-all focus-within:border-[#FC8934] focus-within:ring-2 focus-within:ring-orange-100">

              <input
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendText();
                  }
                }}
                placeholder="Type your message..."
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-[13px] text-gray-700 outline-none placeholder:text-gray-400"
              />

              <button
                onClick={sendText}
                disabled={!msg.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-all hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  background: "linear-gradient(135deg,#FC8934,#F36B19)",
                }}
              >
                <IoSend className="text-lg" />
              </button>

            </div>

            <div className="mt-2 flex items-center justify-center gap-1 text-[9px] text-gray-400">
              <IoShieldCheckmark className="text-[#FC8934]" />
              Secure Customer Support
            </div>

            <div className="mt-1 text-center text-[9px] font-medium text-gray-400">
              Powered by Enabazar
            </div>

          </div>
        </div>
      )}
    </>
  );
}
