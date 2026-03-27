import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function ChatModal({ booking, otherPersonName, onClose, socket }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);

  const bookingId = booking._id;
  const accentColor = user.role === "farmer" ? "#2e7d32" : "#1565c0";

  // Determine other user's ID for typing indicator
  const otherUserId = user.role === "farmer"
    ? booking.serviceProviderId?.userId?._id || booking.serviceProviderId?.userId
    : booking.farmerId?._id || booking.farmerId;

  useEffect(() => {
    fetchMessages();
  }, [bookingId]); // eslint-disable-line

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (data) => {
      if (data.bookingId === bookingId) {
        setMessages(prev => [...prev, data.message]);
      }
    };
    const handleTyping = (data) => {
      if (data.bookingId === bookingId) setIsOtherTyping(data.isTyping);
    };
    socket.on("newMessage", handleNewMessage);
    socket.on("typing", handleTyping);
    return () => { socket.off("newMessage", handleNewMessage); socket.off("typing", handleTyping); };
  }, [socket, bookingId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOtherTyping]);

  const fetchMessages = async () => {
    try {
      const { data } = await axios.get(`http://localhost:5000/api/chat/${bookingId}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setMessages(data);
    } catch (err) { console.log(err); }
    setLoading(false);
  };

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const { data } = await axios.post("http://localhost:5000/api/chat", { bookingId, text: text.trim() }, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setMessages(prev => [...prev, data]);
      setText("");
      // Stop typing indicator
      if (socket && otherUserId) socket.emit("typing", { toUserId: otherUserId, bookingId, isTyping: false });
    } catch (err) { console.log(err); }
    setSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    if (!socket || !otherUserId) return;
    socket.emit("typing", { toUserId: otherUserId, bookingId, isTyping: true });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("typing", { toUserId: otherUserId, bookingId, isTyping: false });
    }, 1500);
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString();
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const dateKey = formatDate(msg.createdAt);
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(msg);
    return groups;
  }, {});

  const serviceLabel = { tractor: "🚜 Tractor", "crop-cutting": "✂️ Crop Cutting", labour: "👷 Labour", "motor-pump-repair": "⚙️ Motor & Pump Repair" };

  return (
    <div style={styles.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={{ ...styles.header, background: accentColor }}>
          <div>
            <p style={styles.headerTitle}>💬 {otherPersonName}</p>
            <p style={styles.headerSub}>{serviceLabel[booking.serviceType] || booking.serviceType} · {booking.date}</p>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Messages */}
        <div style={styles.messages}>
          {loading ? (
            <p style={styles.center}>Loading messages...</p>
          ) : (
            <>
              {Object.keys(groupedMessages).length === 0 && (
                <div style={styles.emptyState}>
                  <p style={{ fontSize: "32px" }}>💬</p>
                  <p style={{ color: "#999", fontSize: "14px" }}>No messages yet. Start the conversation!</p>
                </div>
              )}
              {Object.entries(groupedMessages).map(([date, msgs]) => (
                <div key={date}>
                  <div style={styles.dateDivider}><span style={styles.dateLabel}>{date}</span></div>
                  {msgs.map((msg) => {
                    const isMe = msg.senderId?._id === user._id || msg.senderId === user._id;
                    return (
                      <div key={msg._id} style={{ display: "flex", justifyContent: isMe ? "flex-end" : "flex-start", marginBottom: "8px" }}>
                        <div style={{ ...styles.bubble, ...(isMe ? { ...styles.myBubble, background: accentColor } : styles.theirBubble) }}>
                          <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.5" }}>{msg.text}</p>
                          <p style={{ margin: "4px 0 0", fontSize: "10px", opacity: 0.7, textAlign: isMe ? "right" : "left" }}>{formatTime(msg.createdAt)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
              {isOtherTyping && (
                <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "8px" }}>
                  <div style={styles.typingIndicator}>
                    <span style={styles.dot} /><span style={{ ...styles.dot, animationDelay: "0.2s" }} /><span style={{ ...styles.dot, animationDelay: "0.4s" }} />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div style={styles.inputRow}>
          <textarea
            style={styles.textInput}
            placeholder="Type a message... (Enter to send)"
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            style={{ ...styles.sendBtn, background: text.trim() ? accentColor : "#ccc", cursor: text.trim() ? "pointer" : "not-allowed" }}
            onClick={handleSend}
            disabled={!text.trim() || sending}
          >
            ➤
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100 },
  modal: { background: "white", borderRadius: "16px", width: "90%", maxWidth: "480px", height: "580px", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 10px 40px rgba(0,0,0,0.2)" },
  header: { padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "white", fontWeight: "700", fontSize: "15px", margin: 0 },
  headerSub: { color: "rgba(255,255,255,0.8)", fontSize: "12px", margin: "3px 0 0" },
  closeBtn: { background: "rgba(255,255,255,0.2)", color: "white", border: "none", borderRadius: "50%", width: "30px", height: "30px", fontWeight: "700", cursor: "pointer" },
  messages: { flex: 1, overflowY: "auto", padding: "16px" },
  center: { textAlign: "center", color: "#999", padding: "20px" },
  emptyState: { textAlign: "center", padding: "40px 20px" },
  dateDivider: { textAlign: "center", margin: "12px 0" },
  dateLabel: { background: "#eee", color: "#888", fontSize: "11px", padding: "3px 10px", borderRadius: "10px" },
  bubble: { maxWidth: "72%", padding: "9px 13px", borderRadius: "16px", wordBreak: "break-word" },
  myBubble: { color: "white", borderBottomRightRadius: "4px" },
  theirBubble: { background: "#f0f0f0", color: "#333", borderBottomLeftRadius: "4px" },
  typingIndicator: { background: "#f0f0f0", borderRadius: "16px", padding: "10px 14px", display: "flex", gap: "4px", alignItems: "center" },
  dot: { width: "7px", height: "7px", background: "#aaa", borderRadius: "50%", display: "inline-block", animation: "bounce 1.2s infinite" },
  inputRow: { display: "flex", gap: "10px", padding: "12px 16px", borderTop: "1px solid #eee", alignItems: "flex-end" },
  textInput: { flex: 1, padding: "10px 14px", borderRadius: "20px", border: "1px solid #ddd", fontSize: "14px", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: "1.4" },
  sendBtn: { width: "40px", height: "40px", borderRadius: "50%", border: "none", color: "white", fontSize: "16px", flexShrink: 0 },
};
