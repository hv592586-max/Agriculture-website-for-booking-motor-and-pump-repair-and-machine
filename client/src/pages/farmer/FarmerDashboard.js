import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom"; 
import { io } from "socket.io-client";
import { SERVICE_LABEL } from "../../utils/services";

const socket = io("http://localhost:5000");

export default function FarmerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [bookingForm, setBookingForm] = useState({ serviceType: "", date: "", time: "", location: "", description: "" });

  // Search & Filter
  const [searchText, setSearchText] = useState("");
  const [filterService, setFilterService] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    socket.emit("register", user._id);
    socket.on("bookingUpdated", (data) => { setNotification(data.message); setTimeout(() => setNotification(""), 5000); });
    fetchProviders();
    return () => socket.off("bookingUpdated");
  }, []); // eslint-disable-line

  const fetchProviders = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/farmer/services", { headers: { Authorization: `Bearer ${user.token}` } });
      setProviders(data);
    } catch (err) { console.log(err); }
    setLoading(false);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/bookings", { serviceProviderId: selectedProvider._id, ...bookingForm }, { headers: { Authorization: `Bearer ${user.token}` } });
      alert("Booking request sent successfully!");
      setShowModal(false);
      setBookingForm({ serviceType: "", date: "", time: "", location: "", description: "" });
    } catch (err) { alert(err.response?.data?.message || "Booking failed"); }
  };

  const openBooking = (provider) => {
    setSelectedProvider(provider);
    // Pre-select first service
    setBookingForm({ serviceType: provider.services[0]?.serviceType || "", date: "", time: "", location: "", description: "" });
    setShowModal(true);
  };

  const uniqueLocations = [...new Set(providers.map(p => p.location).filter(Boolean))];
  // All service types that appear in at least one provider
  const availableServiceTypes = [...new Set(providers.flatMap(p => p.services.map(s => s.serviceType)))];

  const filtered = providers
    .filter(p => {
      const nameMatch = !searchText || p.userId?.name?.toLowerCase().includes(searchText.toLowerCase());
      const serviceMatch = !filterService || p.services.some(s => s.serviceType === filterService);
      const locationMatch = !filterLocation || p.location?.toLowerCase().includes(filterLocation.toLowerCase());
      return nameMatch && serviceMatch && locationMatch;
    })
    .sort((a, b) => {
      if (sortBy === "rating-high") return (b.averageRating || 0) - (a.averageRating || 0);
      if (sortBy === "rating-low") return (a.averageRating || 0) - (b.averageRating || 0);
      if (sortBy === "price-low") return Math.min(...a.services.map(s => +s.price || Infinity)) - Math.min(...b.services.map(s => +s.price || Infinity));
      if (sortBy === "price-high") return Math.max(...b.services.map(s => +s.price || 0)) - Math.max(...a.services.map(s => +s.price || 0));
      return 0;
    });

  const clearFilters = () => { setSearchText(""); setFilterService(""); setFilterLocation(""); setSortBy("default"); };
  const hasFilters = searchText || filterService || filterLocation || sortBy !== "default";

  // Get the selected service details for price display in modal
  const selectedServiceMeta = selectedProvider?.services?.find(s => s.serviceType === bookingForm.serviceType);

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h1 style={styles.navTitle}>🌾 Farming Services</h1>
        <div style={styles.navLinks}>
          <span style={styles.welcome}>Welcome, {user.name}!</span>
          <button style={styles.navBtn} onClick={() => navigate("/farmer/bookings")}>My Bookings</button>
          <button style={styles.navBtn} onClick={() => navigate("/profile")}>👤 Profile</button>
          <button style={styles.logoutBtn} onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </div>
      </div>

      {notification && <div style={styles.notification}>🔔 {notification}</div>}

      <div style={styles.content}>
        <h2 style={styles.heading}>Available Services</h2>

        {/* Search & Filter Bar */}
        <div style={styles.filterBar}>
          <div style={styles.searchBox}>
            <span style={{ fontSize: "14px", marginRight: "6px" }}>🔍</span>
            <input style={styles.searchInput} type="text" placeholder="Search by provider name..."
              value={searchText} onChange={e => setSearchText(e.target.value)} />
            {searchText && <button style={styles.clearX} onClick={() => setSearchText("")}>✕</button>}
          </div>
          <select style={styles.select} value={filterService} onChange={e => setFilterService(e.target.value)}>
            <option value="">All Service Types</option>
            {availableServiceTypes.map(t => <option key={t} value={t}>{SERVICE_LABEL[t] || t}</option>)}
          </select>
          <select style={styles.select} value={filterLocation} onChange={e => setFilterLocation(e.target.value)}>
            <option value="">All Locations</option>
            {uniqueLocations.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <select style={styles.select} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="default">Sort By</option>
            <option value="rating-high">⭐ Rating: High → Low</option>
            <option value="rating-low">⭐ Rating: Low → High</option>
            <option value="price-low">💰 Price: Low → High</option>
            <option value="price-high">💰 Price: High → Low</option>
          </select>
          {hasFilters && <button style={styles.clearBtn} onClick={clearFilters}>✕ Clear</button>}
        </div>

        {!loading && (
          <p style={{ color: "#777", fontSize: "13px", marginBottom: "16px" }}>
            {hasFilters ? `Showing ${filtered.length} of ${providers.length} providers` : `${providers.length} providers available`}
          </p>
        )}

        {loading ? <p style={styles.center}>Loading...</p> : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px", background: "white", borderRadius: "12px" }}>
            <p style={{ fontSize: "40px" }}>🔍</p>
            <p style={{ color: "#777" }}>{providers.length === 0 ? "No services available yet." : "No providers match your filters."}</p>
            {hasFilters && <button style={{ ...styles.clearBtn, marginTop: "12px" }} onClick={clearFilters}>Clear Filters</button>}
          </div>
        ) : (
          <div style={styles.grid}>
            {filtered.map((provider) => (
              <div key={provider._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={{ fontSize: "38px" }}>👨‍🌾</span>
                  <div>
                    <h3 style={{ color: "#333", margin: 0 }}>{provider.userId?.name}</h3>
                    <p style={{ color: "#777", fontSize: "13px", margin: "3px 0 0" }}>📍 {provider.location}</p>
                  </div>
                </div>
                {provider.averageRating > 0 && (
                  <p style={{ color: "#f57f17", fontWeight: "600", marginBottom: "10px", fontSize: "14px" }}>
                    ⭐ {Number(provider.averageRating).toFixed(1)} rating
                  </p>
                )}
                <div style={{ marginBottom: "12px" }}>
                  {provider.services.map((s, i) => (
                    <div key={i} style={styles.serviceItem}>
                      <span style={{ fontSize: "13px" }}>{SERVICE_LABEL[s.serviceType] || s.serviceType}</span>
                      <span style={{ color: "#2e7d32", fontWeight: "700", fontSize: "13px" }}>₹{s.price}</span>
                    </div>
                  ))}
                </div>
                <p style={{ color: "#777", fontSize: "13px", marginBottom: "12px" }}>📞 {provider.userId?.phone}</p>
                <button style={styles.bookBtn} onClick={() => openBooking(provider)}>Book Now</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showModal && selectedProvider && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={{ color: "#2e7d32", margin: 0 }}>Book a Service</h3>
                <p style={{ color: "#777", fontSize: "13px", margin: "4px 0 0" }}>from {selectedProvider?.userId?.name}</p>
              </div>
              <button style={styles.modalClose} onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleBookingSubmit}>
              {/* Service Type — shows only THIS provider's services */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Select Service *</label>
                <div style={styles.serviceSelectGrid}>
                  {selectedProvider.services.map((s, i) => {
                    const isChosen = bookingForm.serviceType === s.serviceType;
                    return (
                      <div key={i}
                        style={{ ...styles.serviceOption, ...(isChosen ? styles.serviceOptionSelected : {}) }}
                        onClick={() => setBookingForm({ ...bookingForm, serviceType: s.serviceType })}>
                        <span style={{ fontSize: "20px" }}>{(SERVICE_LABEL[s.serviceType] || s.serviceType).split(" ")[0]}</span>
                        <div>
                          <p style={{ margin: 0, fontWeight: "700", fontSize: "13px", color: isChosen ? "#2e7d32" : "#333" }}>
                            {(SERVICE_LABEL[s.serviceType] || s.serviceType).replace(/^\S+\s/, "")}
                          </p>
                          <p style={{ margin: 0, fontSize: "12px", color: "#2e7d32", fontWeight: "600" }}>₹{s.price}</p>
                          {s.availability && <p style={{ margin: 0, fontSize: "11px", color: "#999" }}>🕐 {s.availability}</p>}
                        </div>
                        <div style={{ ...styles.radioCircle, ...(isChosen ? styles.radioCircleSelected : {}) }}>
                          {isChosen && "●"}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {!bookingForm.serviceType && <p style={{ color: "#c62828", fontSize: "12px", marginTop: "6px" }}>Please select a service</p>}
              </div>

              {selectedServiceMeta?.description && (
                <div style={{ background: "#f1f8e9", padding: "10px 12px", borderRadius: "8px", marginBottom: "14px", fontSize: "13px", color: "#555" }}>
                  📝 {selectedServiceMeta.description}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Date *</label>
                  <input style={styles.input} type="date" value={bookingForm.date}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })} required />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Time *</label>
                  <input style={styles.input} type="time" value={bookingForm.time} onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })} required />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Farm Location *</label>
                <input style={styles.input} type="text" placeholder="Village / area where service is needed"
                  value={bookingForm.location} onChange={e => setBookingForm({ ...bookingForm, location: e.target.value })} required />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Additional Details</label>
                <textarea style={styles.input} placeholder="Describe your requirement, field size, any special instructions..."
                  value={bookingForm.description} onChange={e => setBookingForm({ ...bookingForm, description: e.target.value })} rows={3} />
              </div>

              <div style={styles.paymentNote}>
                <span style={{ fontSize: "18px" }}>💵</span>
                <div>
                  <p style={{ margin: 0, fontWeight: "700", color: "#2e7d32" }}>Cash on Delivery</p>
                  <p style={{ margin: 0, fontSize: "12px", color: "#777" }}>Payment will be collected after the service is completed</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "4px" }}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" style={{ ...styles.submitBtn, opacity: bookingForm.serviceType ? 1 : 0.5 }} disabled={!bookingForm.serviceType}>
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", background: "#f5f5f5" },
  navbar: { background: "#2e7d32", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  navTitle: { color: "white", fontSize: "20px" },
  navLinks: { display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" },
  welcome: { color: "white", fontSize: "14px" },
  navBtn: { background: "white", color: "#2e7d32", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  logoutBtn: { background: "#c62828", color: "white", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  notification: { background: "#2e7d32", color: "white", padding: "12px", textAlign: "center", fontWeight: "600" },
  content: { padding: "24px" },
  heading: { color: "#2e7d32", marginBottom: "16px", fontSize: "22px" },
  filterBar: { display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "12px", alignItems: "center", background: "white", padding: "16px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" },
  searchBox: { display: "flex", alignItems: "center", flex: "1 1 200px", border: "1px solid #ddd", borderRadius: "8px", padding: "0 10px", background: "#fafafa" },
  searchInput: { flex: 1, border: "none", outline: "none", padding: "9px 0", fontSize: "14px", background: "transparent" },
  clearX: { background: "none", border: "none", cursor: "pointer", color: "#999", fontSize: "12px" },
  select: { flex: "1 1 150px", padding: "9px 10px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "13px", background: "#fafafa" },
  clearBtn: { padding: "9px 14px", borderRadius: "8px", background: "#ffebee", color: "#c62828", border: "none", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
  center: { textAlign: "center", color: "#777" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" },
  card: { background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  cardHeader: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" },
  serviceItem: { display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f0f0f0", alignItems: "center" },
  bookBtn: { width: "100%", padding: "10px", background: "#2e7d32", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "white", borderRadius: "16px", padding: "28px", width: "90%", maxWidth: "520px", maxHeight: "92vh", overflowY: "auto" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" },
  modalClose: { background: "#f5f5f5", border: "none", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", fontWeight: "700", fontSize: "14px" },
  formGroup: { marginBottom: "14px" },
  label: { display: "block", marginBottom: "6px", color: "#555", fontWeight: "600", fontSize: "13px" },
  input: { width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box" },
  serviceSelectGrid: { display: "flex", flexDirection: "column", gap: "8px" },
  serviceOption: { display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", border: "2px solid #eee", borderRadius: "10px", cursor: "pointer", background: "#fafafa" },
  serviceOptionSelected: { border: "2px solid #2e7d32", background: "#f1f8e9" },
  radioCircle: { marginLeft: "auto", width: "20px", height: "20px", borderRadius: "50%", border: "2px solid #ccc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", flexShrink: 0 },
  radioCircleSelected: { border: "2px solid #2e7d32", color: "#2e7d32" },
  paymentNote: { display: "flex", gap: "12px", alignItems: "center", background: "#e8f5e9", padding: "12px", borderRadius: "10px", marginBottom: "16px" },
  cancelBtn: { flex: 1, padding: "11px", background: "#f5f5f5", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer", fontSize: "14px" },
  submitBtn: { flex: 1, padding: "11px", background: "#2e7d32", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer", fontSize: "14px" },
};
