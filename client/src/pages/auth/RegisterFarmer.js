import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function RegisterFarmer() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post("http://localhost:5000/api/auth/register/farmer", form);
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>🌾</div>
        <h2 style={styles.title}>Farmer Registration</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          {["name", "email", "phone", "password"].map((field) => (
            <div key={field} style={styles.formGroup}>
              <label style={styles.label}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input style={styles.input} type={field === "password" ? "password" : field === "email" ? "email" : "text"}
                placeholder={`Enter your ${field}`} value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })} required />
            </div>
          ))}
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
        <div style={styles.links}>
          <p>Already have an account? <Link to="/login" style={styles.link}>Login here</Link></p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #e8f5e9, #c8e6c9)" },
  card: { background: "white", padding: "40px", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px" },
  logo: { fontSize: "48px", textAlign: "center", marginBottom: "10px" },
  title: { textAlign: "center", color: "#2e7d32", fontSize: "24px", marginBottom: "20px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", marginBottom: "6px", color: "#555", fontWeight: "600" },
  input: { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px" },
  button: { width: "100%", padding: "12px", background: "#2e7d32", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "600", marginTop: "8px" },
  error: { background: "#ffebee", color: "#c62828", padding: "10px", borderRadius: "8px", marginBottom: "16px", textAlign: "center" },
  links: { marginTop: "20px", textAlign: "center", color: "#555" },
  link: { color: "#2e7d32", fontWeight: "600", textDecoration: "none" },
};
