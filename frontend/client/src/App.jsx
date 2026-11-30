import { useEffect, useState } from "react";
import { customersApi, deliveriesApi } from "./services/api.js";

const emptyProfile = { fullName: "", phone: "", email: "", address: "" };
const emptyDelivery = { receiverName: "", receiverPhone: "", receiverAddress: "", totalWeight: "1", codAmount: "0", note: "" };
const money = (value) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value || 0);

export default function App() {
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [profile, setProfile] = useState(emptyProfile);
  const [delivery, setDelivery] = useState(emptyDelivery);
  const [trackingCode, setTrackingCode] = useState("");
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadCustomers() {
    try {
      const rows = await customersApi.list();
      setCustomers(rows);
      if (!customerId && rows.length) setCustomerId(String(rows[0].id));
    } catch (err) { setError(`Không tải được khách hàng: ${err.message}`); }
  }
  useEffect(() => { loadCustomers(); }, []);

  function updateProfile(event) { setProfile({ ...profile, [event.target.name]: event.target.value }); }
  function updateDelivery(event) { setDelivery({ ...delivery, [event.target.name]: event.target.value }); }

  async function saveProfile(event) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const saved = await customersApi.create(profile);
      const rows = await customersApi.list();
      setCustomers(rows); setCustomerId(String(saved.id)); setProfile(emptyProfile);
      setNotice(`Đã lưu hồ sơ người gửi: ${saved.fullName}.`);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function placeOrder(event) {
    event.preventDefault(); setBusy(true); setError(""); setNotice(""); setTrackedOrder(null);
    try {
      const order = await deliveriesApi.place({
        customerId: Number(customerId), receiverName: delivery.receiverName,
        receiverPhone: delivery.receiverPhone, receiverAddress: delivery.receiverAddress,
        totalWeight: Number(delivery.totalWeight), codAmount: Number(delivery.codAmount), note: delivery.note || null,
      });
      setTrackingCode(order.trackingCode);
      setTrackedOrder(order);
      setNotice("Đã tạo vận đơn. Lưu lại mã bên dưới để theo dõi hành trình.");
      setDelivery(emptyDelivery);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function trackOrder(event) {
    event.preventDefault(); setBusy(true); setError(""); setTrackedOrder(null);
    try { setTrackedOrder(await deliveriesApi.track(trackingCode.trim())); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const selectedCustomer = customers.find((customer) => String(customer.id) === customerId);

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#home"><span className="brand-mark">C</span> chuyển<span className="brand-dot">.</span></a><nav><a href="#send">Gửi hàng</a><a href="#track">Tra cứu</a><a href="http://localhost:5174" className="nav-admin">Quản trị ↗</a></nav></header>
    <main id="home">
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow"><i /> GIAO HÀNG TOÀN QUỐC</span><h1>Gửi một món quà.<br /><em>Trao ngàn niềm vui.</em></h1><p>Tạo vận đơn nhanh, theo dõi hành trình rõ ràng. Mỗi chuyến đi đều có một mã riêng dành cho bạn.</p><a className="button button-dark" href="#send">Tạo vận đơn <span>↓</span></a></div>
        <div className="hero-art" aria-label="Minh họa xe giao hàng"><div className="sun"/><div className="route route-one"/><div className="route route-two"/><div className="parcel parcel-back"/><div className="parcel parcel-main"><span>GỬI YÊU THƯƠNG</span><b>✳</b></div><div className="mini-van"><span/><i/><i/></div><div className="art-caption">Từ tay bạn<br />đến tận cửa.</div></div>
      </section>

      <section className="trust-row"><div><b>01</b><span>Đơn giản<br />trong vài bước</span></div><div><b>02</b><span>Mã vận đơn<br />riêng từng gói</span></div><div><b>03</b><span>Hành trình<br />luôn cập nhật</span></div><div className="trust-note">Một trải nghiệm gửi hàng<br />nhẹ nhàng hơn mỗi ngày.</div></section>

      <section id="send" className="send-section">
        <div className="section-heading"><span className="eyebrow">BẮT ĐẦU TẠI ĐÂY</span><h2>Tạo vận đơn mới</h2><p>Điền thông tin người nhận, chúng tôi sẽ lo phần còn lại.</p></div>
        <div className="form-grid">
          <form className="panel profile-panel" onSubmit={saveProfile}>
            <div className="panel-heading"><span className="step">01</span><div><h3>Thông tin người gửi</h3><p>Chọn hồ sơ có sẵn hoặc tạo hồ sơ mới.</p></div></div>
            <label>Hồ sơ người gửi<select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required><option value="">Chọn người gửi</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.fullName} · {customer.phone}</option>)}</select></label>
            {selectedCustomer && <div className="profile-card"><span className="avatar">{selectedCustomer.fullName?.slice(0, 1)}</span><div><b>{selectedCustomer.fullName}</b><span>{selectedCustomer.phone}</span><small>{selectedCustomer.address}</small></div></div>}
            <details className="new-profile"><summary>+ Tạo hồ sơ người gửi mới</summary><div className="fields">
              <label>Họ và tên<input name="fullName" value={profile.fullName} onChange={updateProfile} required maxLength="100" /></label>
              <label>Số điện thoại<input name="phone" value={profile.phone} onChange={updateProfile} required pattern="(0|\+84)[0-9]{9,10}" placeholder="0912345678" /></label>
              <label>Email <small>(không bắt buộc)</small><input name="email" type="email" value={profile.email} onChange={updateProfile} /></label>
              <label className="full-field">Địa chỉ lấy hàng<input name="address" value={profile.address} onChange={updateProfile} required maxLength="255" /></label>
              <button className="button button-outline" disabled={busy}>Lưu hồ sơ</button>
            </div></details>
          </form>

          <form className="panel receiver-panel" onSubmit={placeOrder}>
            <div className="panel-heading"><span className="step">02</span><div><h3>Thông tin người nhận</h3><p>Thông tin này sẽ được dùng để giao kiện hàng.</p></div></div>
            <div className="fields">
              <label>Người nhận<input name="receiverName" value={delivery.receiverName} onChange={updateDelivery} required maxLength="100" placeholder="Tên người nhận" /></label>
              <label>Số điện thoại<input name="receiverPhone" value={delivery.receiverPhone} onChange={updateDelivery} required pattern="(0|\+84)[0-9]{9,10}" placeholder="09xxxxxxxx" /></label>
              <label className="full-field">Địa chỉ giao hàng<input name="receiverAddress" value={delivery.receiverAddress} onChange={updateDelivery} required maxLength="255" placeholder="Số nhà, đường, phường, quận, tỉnh" /></label>
              <label>Khối lượng (kg)<input name="totalWeight" type="number" min="0.01" step="0.01" value={delivery.totalWeight} onChange={updateDelivery} required /></label>
              <label>Tiền thu hộ (₫)<input name="codAmount" type="number" min="0" step="1000" value={delivery.codAmount} onChange={updateDelivery} /></label>
              <label className="full-field">Ghi chú <small>(không bắt buộc)</small><textarea name="note" rows="2" value={delivery.note} onChange={updateDelivery} maxLength="500" placeholder="Lưu ý khi giao hàng" /></label>
              <div className="fee-note full-field">Phí tham khảo: 20.000₫ + 5.000₫ cho mỗi kg. Phí chính xác được tính khi tạo đơn.</div>
              <button className="button button-dark full-field" disabled={busy || !customerId}>{busy ? "Đang xử lý…" : "Xác nhận gửi hàng"}<span>↗</span></button>
            </div>
          </form>
        </div>
        {notice && <div className="notice success">{notice}</div>}{error && <div className="notice error">{error}</div>}
        {trackedOrder && <div className="order-result"><div><span className="eyebrow">MÃ VẬN ĐƠN CỦA BẠN</span><strong>{trackedOrder.trackingCode}</strong><span>Trạng thái: {trackedOrder.status}</span></div><div className="result-fee"><span>Phí vận chuyển</span><b>{money(trackedOrder.shippingFee)}</b></div></div>}
      </section>

      <section id="track" className="tracking-section"><div><span className="eyebrow">THEO DÕI KIỆN HÀNG</span><h2>Gói hàng đang ở đâu?</h2><p>Nhập mã vận đơn để xem thông tin mới nhất.</p></div><form onSubmit={trackOrder}><input aria-label="Mã vận đơn" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} placeholder="Ví dụ: VC2601010000001001" required /><button className="button button-dark" disabled={busy}>Tra cứu <span>↗</span></button></form>{trackedOrder && <div className="tracking-result"><div><b>{trackedOrder.trackingCode}</b><span>{trackedOrder.receiverName} · {trackedOrder.receiverAddress}</span></div><strong className="status-pill">{trackedOrder.status}</strong></div>}</section>
    </main>
    <footer><a className="brand" href="#home"><span className="brand-mark">C</span> chuyển<span className="brand-dot">.</span></a><span>Gửi hàng an tâm, từng chặng đường.</span><span>© Chuyển · 2026</span></footer>
  </div>;
}
