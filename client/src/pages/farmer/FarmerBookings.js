import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { SERVICE_LABEL } from "../../utils/services";
import { io } from "socket.io-client";
import ChatModal from "../../components/ChatModal";

const socket = io("http://localhost:5000");

export default function FarmerBookings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [review, setReview] = useState({ rating: 5, comment: "" });
  const [chatBooking, setChatBooking] = useState(null);
  const [unreadCounts, setUnreadCounts] = useState({});
 
  useEffect(() => {
    socket.emit("register", user._id);
    fetchBookings();
    fetchUnreadCounts();
    socket.on("newMessage", (data) => {
      setUnreadCounts(prev => ({ ...prev, [data.bookingId]: (prev[data.bookingId] || 0) + 1 }));
    });
    return () => socket.off("newMessage");
  }, []); // eslint-disable-line

  const fetchBookings = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/bookings/my", { headers: { Authorization: `Bearer ${user.token}` } });
      setBookings(data);
    } catch (err) { console.log(err); }
    setLoading(false);
  };

  const fetchUnreadCounts = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/chat/unread/counts", { headers: { Authorization: `Bearer ${user.token}` } });
      setUnreadCounts(data);
    } catch (err) { console.log(err); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await axios.put(`http://localhost:5000/api/bookings/cancel/${id}`, {}, { headers: { Authorization: `Bearer ${user.token}` } });
      alert("Booking cancelled!");
      fetchBookings();
    } catch (err) { alert(err.response?.data?.message || "Cancel failed"); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/reviews", { serviceProviderId: selectedBooking.serviceProviderId._id, bookingId: selectedBooking._id, ...review }, { headers: { Authorization: `Bearer ${user.token}` } });
      alert("Review submitted!");
      setReviewModal(false);
      fetchBookings();
    } catch (err) { alert(err.response?.data?.message || "Review failed"); }
  };

  const openChat = (booking) => {
    setChatBooking(booking);
    setUnreadCounts(prev => ({ ...prev, [booking._id]: 0 }));
  };

  const statusColor = { pending: "#f57f17", accepted: "#2e7d32", rejected: "#c62828", cancelled: "#777", completed: "#1565c0" };
  const canChat = (status) => ["pending", "accepted"].includes(status);

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h1 style={styles.navTitle}>🌾 Farming Services</h1>
        <div style={{ display: "flex", gap: "12px" }}>
          <button style={styles.navBtn} onClick={() => navigate("/farmer")}>Dashboard</button>
          <button style={styles.navBtn} onClick={() => navigate("/profile")}>👤 Profile</button>
          <button style={styles.logoutBtn} onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </div>
      </div>
      <div style={styles.content}>
        <h2 style={styles.heading}>My Bookings</h2>
        {loading ? <p style={styles.center}>Loading...</p> : bookings.length === 0 ? <p style={styles.center}>No bookings found.</p> : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {bookings.map((b) => (
              <div key={b._id} style={styles.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <div>
                    <h3 style={{ color: "#333" }}>{SERVICE_LABEL[b.serviceType] || b.serviceType}</h3>
                    <p style={{ color: "#777", fontSize: "13px" }}>Provider: {b.serviceProviderId?.userId?.name}</p>
                  </div>
                  <span style={{ background: statusColor[b.status], color: "white", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>{b.status.toUpperCase()}</span>
                </div>
                <div style={{ color: "#555", fontSize: "13px", lineHeight: "1.8", marginBottom: "12px" }}>
                  <p>📅 {b.date} at 🕐 {b.time}</p>
                  <p>📍 {b.location}</p>
                  <p>💵 {b.paymentMethod}</p>
                  {b.description && <p>📝 {b.description}</p>}
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {b.status === "pending" && <button style={styles.cancelBtn} onClick={() => handleCancel(b._id)}>Cancel Booking</button>}
                  {(b.status === "accepted" || b.status === "completed") && (
                    <button style={styles.reviewBtn} onClick={() => { setSelectedBooking(b); setReviewModal(true); }}>⭐ Give Review</button>
                  )}
                  {canChat(b.status) && (
                    <button style={styles.chatBtn} onClick={() => openChat(b)}>
                      💬 Chat
                      {unreadCounts[b._id] > 0 && (
                        <span style={styles.badge}>{unreadCounts[b._id]}</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reviewModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{ color: "#2e7d32", marginBottom: "20px" }}>⭐ Submit Review</h3>
            <form onSubmit={handleReviewSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Rating</label>
                <select style={styles.input} value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
                  <option value={5}>⭐⭐⭐⭐⭐ Excellent</option>
                  <option value={4}>⭐⭐⭐⭐ Good</option>
                  <option value={3}>⭐⭐⭐ Average</option>
                  <option value={2}>⭐⭐ Poor</option>
                  <option value={1}>⭐ Very Poor</option>
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Comment</label>
                <textarea style={styles.input} placeholder="Write your review..." value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} rows={3} />
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <button type="button" style={styles.cancelBtn} onClick={() => setReviewModal(false)}>Cancel</button>
                <button type="submit" style={styles.submitBtn}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {chatBooking && (
        <ChatModal
          booking={chatBooking}
          otherPersonName={chatBooking.serviceProviderId?.userId?.name || "Provider"}
          onClose={() => setChatBooking(null)}
          socket={socket}
        />
      )}
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", background: "#f5f5f5" },
  navbar: { background: "#2e7d32", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  navTitle: { color: "white", fontSize: "20px" },
  navBtn: { background: "white", color: "#2e7d32", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  logoutBtn: { background: "#c62828", color: "white", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  content: { padding: "24px" },
  heading: { color: "#2e7d32", marginBottom: "20px", fontSize: "22px" },
  center: { textAlign: "center", color: "#777" },
  card: { background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  cancelBtn: { padding: "8px 16px", background: "#ffebee", color: "#c62828", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  reviewBtn: { padding: "8px 16px", background: "#fff8e1", color: "#f57f17", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  chatBtn: { padding: "8px 16px", background: "#e3f2fd", color: "#1565c0", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "pointer", position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" },
  badge: { background: "#c62828", color: "white", borderRadius: "50%", minWidth: "18px", height: "18px", fontSize: "11px", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "700" },
  overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "white", borderRadius: "16px", padding: "30px", width: "90%", maxWidth: "400px" },
  formGroup: { marginBottom: "14px" },
  label: { display: "block", marginBottom: "6px", color: "#555", fontWeight: "600" },
  input: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px" },
  submitBtn: { flex: 1, padding: "10px", background: "#2e7d32", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
};
