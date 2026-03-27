import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post("http://localhost:5000/api/auth/login", form);
      login(data);
      if (data.role === "farmer") navigate("/farmer");
      else if (data.role === "serviceprovider") navigate("/provider");
      else if (data.role === "admin") navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>🌾</div>
        <h2 style={styles.title}>Farming Services</h2>
        <p style={styles.subtitle}>Login to your account</p>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" placeholder="Enter your email"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" placeholder="Enter your password"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <div style={styles.links}>
          <p>Are you a farmer? <Link to="/register/farmer" style={styles.link}>Register here</Link></p>
          <p>Are you a service provider? <Link to="/register/provider" style={styles.link}>Register here</Link></p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #e8f5e9, #c8e6c9)" },
  card: { background: "white", padding: "40px", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px" },
  logo: { fontSize: "48px", textAlign: "center", marginBottom: "10px" },
  title: { textAlign: "center", color: "#2e7d32", fontSize: "24px", marginBottom: "5px" },
  subtitle: { textAlign: "center", color: "#777", marginBottom: "24px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", marginBottom: "6px", color: "#555", fontWeight: "600" },
  input: { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px" },
  button: { width: "100%", padding: "12px", background: "#2e7d32", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "600", marginTop: "8px" },
  error: { background: "#ffebee", color: "#c62828", padding: "10px", borderRadius: "8px", marginBottom: "16px", textAlign: "center" },
  links: { marginTop: "20px", textAlign: "center", color: "#555", lineHeight: "2" },
  link: { color: "#2e7d32", fontWeight: "600", textDecoration: "none" },
};
