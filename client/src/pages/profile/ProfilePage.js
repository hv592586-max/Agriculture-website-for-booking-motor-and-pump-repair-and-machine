import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", currentPassword: "", newPassword: "", confirmPassword: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const backPath = user.role === "farmer" ? "/farmer" : "/provider";

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    axios.get("http://localhost:5000/api/profile", { headers: { Authorization: `Bearer ${user.token}` } })
      .then(({ data }) => { setForm(f => ({ ...f, name: data.name, phone: data.phone })); })
      .catch(() => showToast("Failed to load profile", "error"))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  const handleSave = async () => {
    if (form.newPassword && form.newPassword !== form.confirmPassword)
      return showToast("New passwords do not match", "error");
    if (form.newPassword && form.newPassword.length < 6)
      return showToast("Password must be at least 6 characters", "error");
    setSaving(true);
    try {
      const payload = { name: form.name, phone: form.phone };
      if (form.newPassword) { payload.currentPassword = form.currentPassword; payload.newPassword = form.newPassword; }
      const { data } = await axios.put("http://localhost:5000/api/profile", payload, { headers: { Authorization: `Bearer ${user.token}` } });
      // Update stored user context name
      login({ ...user, name: data.name });
      setForm(f => ({ ...f, currentPassword: "", newPassword: "", confirmPassword: "" }));
      showToast("Profile updated successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Update failed", "error");
    }
    setSaving(false);
  };

  const avatarColor = user.role === "farmer" ? "#2e7d32" : "#1565c0";
  const initials = form.name ? form.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={{ ...styles.navbar, background: avatarColor }}>
        <h1 style={styles.navTitle}>{user.role === "farmer" ? "🌾 Farming Services" : "🔧 Service Provider"}</h1>
        <div style={{ display: "flex", gap: "12px" }}>
          <button style={{ ...styles.navBtn, color: avatarColor }} onClick={() => navigate(backPath)}>← Back</button>
        </div>
      </div>

      {toast && (
        <div style={{ ...styles.toast, background: toast.type === "error" ? "#c62828" : "#2e7d32" }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      {loading ? <p style={styles.center}>Loading...</p> : (
        <div style={styles.content}>
          {/* Avatar */}
          <div style={styles.avatarSection}>
            <div style={{ ...styles.avatar, background: avatarColor }}>{initials}</div>
            <h2 style={{ color: "#333", marginTop: "12px" }}>{form.name}</h2>
            <span style={{ ...styles.roleBadge, background: avatarColor }}>
              {user.role === "farmer" ? "👨‍🌾 Farmer" : "🔧 Service Provider"}
            </span>
            <p style={{ color: "#777", fontSize: "13px", marginTop: "8px" }}>📧 {user.email}</p>
          </div>

          {/* Info Card */}
          <div style={styles.card}>
            <h3 style={{ ...styles.cardTitle, color: avatarColor }}>👤 Personal Information</h3>
            <div style={styles.formGroup}>
              <label style={styles.label}>Full Name</label>
              <input style={styles.input} type="text" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Phone Number</label>
              <input style={styles.input} type="text" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Your phone number" />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email (cannot change)</label>
              <input style={{ ...styles.input, background: "#f5f5f5", color: "#999" }} type="email" value={user.email} readOnly />
            </div>
          </div>

          {/* Password Card */}
          <div style={styles.card}>
            <h3 style={{ ...styles.cardTitle, color: avatarColor }}>🔒 Change Password</h3>
            <p style={{ color: "#999", fontSize: "13px", marginBottom: "16px" }}>Leave blank to keep your current password</p>
            <div style={styles.formGroup}>
              <label style={styles.label}>Current Password</label>
              <input style={styles.input} type="password" value={form.currentPassword}
                onChange={e => setForm({ ...form, currentPassword: e.target.value })} placeholder="Enter current password" />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>New Password</label>
              <input style={styles.input} type="password" value={form.newPassword}
                onChange={e => setForm({ ...form, newPassword: e.target.value })} placeholder="Min 6 characters" />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Confirm New Password</label>
              <input
                style={{ ...styles.input, borderColor: form.newPassword && form.confirmPassword && form.newPassword !== form.confirmPassword ? "#c62828" : "#ddd" }}
                type="password" value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat new password" />
            </div>
          </div>

          <button style={{ ...styles.saveBtn, background: avatarColor }} onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "💾 Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", background: "#f5f5f5" },
  navbar: { padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  navTitle: { color: "white", fontSize: "20px" },
  navBtn: { background: "white", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  toast: { color: "white", padding: "12px 24px", textAlign: "center", fontWeight: "600", fontSize: "14px" },
  content: { padding: "24px", maxWidth: "560px", margin: "0 auto" },
  avatarSection: { textAlign: "center", marginBottom: "24px" },
  avatar: { width: "80px", height: "80px", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "28px", fontWeight: "700" },
  roleBadge: { display: "inline-block", color: "white", padding: "4px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  card: { background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", marginBottom: "20px" },
  cardTitle: { fontSize: "16px", fontWeight: "700", marginBottom: "16px" },
  formGroup: { marginBottom: "14px" },
  label: { display: "block", marginBottom: "6px", color: "#555", fontWeight: "600", fontSize: "13px" },
  input: { width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box" },
  saveBtn: { width: "100%", padding: "13px", color: "white", border: "none", borderRadius: "10px", fontWeight: "700", fontSize: "15px", cursor: "pointer" },
  center: { textAlign: "center", color: "#777", padding: "40px" },
};
