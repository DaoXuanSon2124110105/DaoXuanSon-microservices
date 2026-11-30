import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "./services/api.js";

const resources = [
  { key: "orders", title: "Vận đơn", icon: "▣", service: "delivery", path: "/delivery-orders", columns: ["trackingCode", "receiverName", "receiverAddress", "shippingFee", "status"], fields: ["customerId", "senderName", "senderPhone", "senderAddress", "receiverName", "receiverPhone", "receiverAddress", "shippingFee", "codAmount", "totalWeight", "note"], labels: { customerId: "Mã khách", senderName: "Người gửi", senderPhone: "SĐT gửi", senderAddress: "Địa chỉ gửi", receiverName: "Người nhận", receiverPhone: "SĐT nhận", receiverAddress: "Địa chỉ nhận", shippingFee: "Phí giao", codAmount: "Thu hộ COD", totalWeight: "Khối lượng (kg)", note: "Ghi chú" }, types: { customerId: "number", shippingFee: "number", codAmount: "number", totalWeight: "number", note: "textarea" } },
  { key: "customers", title: "Khách hàng", icon: "♙", service: "customer", path: "/customers", columns: ["fullName", "phone", "email", "address"], fields: ["fullName", "phone", "email", "address"], labels: { fullName: "Họ tên", phone: "Số điện thoại", email: "Email", address: "Địa chỉ" } },
  { key: "drivers", title: "Tài xế", icon: "♧", service: "driver", path: "/drivers", columns: ["fullName", "phone", "licenseClass", "status"], fields: ["fullName", "phone", "email", "citizenId", "licenseNumber", "licenseClass", "status", "hireDate"], labels: { fullName: "Họ tên", phone: "Số điện thoại", email: "Email", citizenId: "CCCD", licenseNumber: "Số bằng lái", licenseClass: "Hạng bằng", status: "Trạng thái", hireDate: "Ngày vào làm" }, types: { hireDate: "date" }, options: { status: ["AVAILABLE", "BUSY", "OFF_DUTY", "SUSPENDED"] } },
  { key: "vehicles", title: "Phương tiện", icon: "▰", service: "driver", path: "/vehicles", columns: ["plateNumber", "vehicleType", "brand", "capacityKg", "status"], fields: ["plateNumber", "vehicleType", "brand", "capacityKg", "status", "driverId"], labels: { plateNumber: "Biển số", vehicleType: "Loại xe", brand: "Thương hiệu", capacityKg: "Tải trọng (kg)", status: "Trạng thái", driverId: "Mã tài xế" }, types: { capacityKg: "number", driverId: "number" }, options: { vehicleType: ["MOTORBIKE", "VAN", "TRUCK"], status: ["ACTIVE", "MAINTENANCE", "INACTIVE"] } },
  { key: "shifts", title: "Ca làm", icon: "◷", service: "driver", path: "/driver-shifts", columns: ["shiftDate", "startTime", "endTime", "workingArea"], fields: ["shiftDate", "startTime", "endTime", "workingArea", "note", "driverId"], labels: { shiftDate: "Ngày", startTime: "Bắt đầu", endTime: "Kết thúc", workingArea: "Khu vực", note: "Ghi chú", driverId: "Mã tài xế" }, types: { shiftDate: "date", startTime: "time", endTime: "time", driverId: "number" } },
  { key: "items", title: "Kiện hàng", icon: "◇", service: "delivery", path: "/delivery-items", columns: ["itemName", "quantity", "weight", "declaredValue"], fields: ["itemName", "quantity", "weight", "declaredValue", "deliveryOrderId"], labels: { itemName: "Tên hàng", quantity: "Số lượng", weight: "Khối lượng", declaredValue: "Giá trị khai báo", deliveryOrderId: "Mã vận đơn" }, types: { quantity: "number", weight: "number", declaredValue: "number", deliveryOrderId: "number" } },
  { key: "events", title: "Lịch sử vận đơn", icon: "↗", service: "delivery", path: "/tracking-events", columns: ["status", "location", "description", "eventTime"], fields: ["status", "location", "description", "deliveryOrderId"], labels: { status: "Trạng thái", location: "Vị trí", description: "Mô tả", deliveryOrderId: "Mã vận đơn" }, types: { deliveryOrderId: "number" }, options: { status: ["PENDING", "ASSIGNED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED", "CANCELLED"] } },
];
const optionalFields = new Set(["email", "note", "workingArea", "brand", "declaredValue", "driverId", "deliveryOrderId", "hireDate"]);
const labels = { PENDING: "Chờ xử lý", ASSIGNED: "Đã phân công", PICKED_UP: "Đã lấy hàng", IN_TRANSIT: "Đang giao", DELIVERED: "Đã giao", FAILED: "Giao thất bại", CANCELLED: "Đã hủy", AVAILABLE: "Sẵn sàng", ON_DUTY: "Đang làm", INACTIVE: "Ngừng hoạt động", ACTIVE: "Đang hoạt động", MAINTENANCE: "Bảo trì", MOTORBIKE: "Xe máy", VAN: "Xe van", TRUCK: "Xe tải" };
const money = (value) => value == null ? "—" : new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value);
function blank(resource, row = {}) {
  return Object.fromEntries(resource.fields.map((field) => {
    let value = row[field] ?? (field === "driverId" ? row.driver?.id : field === "deliveryOrderId" ? row.deliveryOrder?.id : "") ?? "";
    if (resource.types?.[field] === "time" && value) value = String(value).slice(0, 5);
    return [field, value];
  }));
}
function payloadFor(resource, form) {
  const body = {};
  for (const field of resource.fields) {
    let value = form[field];
    if (value === "" && optionalFields.has(field)) value = null;
    else if (resource.types?.[field] === "number") value = Number(value);
    if (field === "driverId") body.driver = value ? { id: value } : null;
    else if (field === "deliveryOrderId") body.deliveryOrder = value ? { id: value } : null;
    else body[field] = value;
  }
  return body;
}

export default function App() {
  const [active, setActive] = useState("orders");
  const resource = resources.find((item) => item.key === active);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true); setError("");
    try { setRows(await apiRequest(resource.service, resource.path)); }
    catch (err) { setRows([]); setError(err.message); }
    finally { setBusy(false); }
  }, [resource]);
  useEffect(() => { setEditing(null); setFormOpen(false); setQuery(""); setNotice(""); load(); }, [load]);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("vi");
    if (!term) return rows;
    return rows.filter((row) => resource.columns.some((key) => String(row[key] ?? "").toLocaleLowerCase("vi").includes(term)));
  }, [rows, query, resource]);

  function newRecord() { setEditing(null); setForm(blank(resource)); setFormOpen(true); setError(""); setNotice(""); }
  function editRecord(row) { setEditing(row); setForm(blank(resource, row)); setFormOpen(true); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function closeForm() { setFormOpen(false); setEditing(null); }
  function updateField(event) { setForm((prev) => ({ ...prev, [event.target.name]: event.target.value })); }

  async function save(event) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const body = JSON.stringify(payloadFor(resource, form));
      if (editing) await apiRequest(resource.service, `${resource.path}/${editing.id}`, { method: "PUT", body });
      else await apiRequest(resource.service, resource.path, { method: "POST", body });
      setNotice(editing ? "Đã cập nhật bản ghi." : "Đã tạo bản ghi mới."); closeForm(); await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function remove(row) {
    if (!window.confirm(`Xóa bản ghi #${row.id}?`)) return;
    setBusy(true); setError(""); setNotice("");
    try { await apiRequest(resource.service, `${resource.path}/${row.id}`, { method: "DELETE" }); setNotice("Đã xóa bản ghi."); await load(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function setStatus(row, status) {
    if (!status || status === row.status) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("delivery", `/delivery-orders/${row.id}/status`, { method: "PUT", body: JSON.stringify({ status, description: `Cập nhật bởi quản trị viên: ${status}` }) });
      setNotice(`Đã chuyển trạng thái đơn ${row.trackingCode}.`); await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  function display(value, field) {
    if (value == null || value === "") return "—";
    if (["shippingFee", "declaredValue"].includes(field)) return money(value);
    return ({ BUSY: "Đang giao", OFF_DUTY: "Nghỉ", SUSPENDED: "Tạm khóa" })[value] || labels[value] || String(value);
  }

  return <div className="admin-app">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-icon">C</span><span>chuyển<span className="brand-period">.</span><small>LOGISTICS CONSOLE</small></span></a>
      <div className="side-caption">VẬN HÀNH</div>
      <nav>{resources.map((item) => <button key={item.key} className={`side-link ${active === item.key ? "active" : ""}`} onClick={() => setActive(item.key)}><span>{item.icon}</span>{item.title}</button>)}</nav>
      <div className="sidebar-bottom"><span className="live-dot"/> Hệ thống đang hoạt động<a href="http://localhost:5173">← Mở giao diện khách</a></div>
    </aside>

    <main className="workspace">
      <header className="workspace-top"><div><span className="breadcrumb">Bảng điều khiển / <b>{resource.title}</b></span><h1>Quản lý {resource.title.toLocaleLowerCase("vi")}</h1></div><div className="admin-user"><span className="user-avatar">AD</span><span><b>Quản trị viên</b><small>Điều phối vận hành</small></span></div></header>
      <section className="summary-row"><div className="summary-card"><span>TỔNG BẢN GHI</span><b>{rows.length.toLocaleString("vi-VN")}</b><small>Trong mục {resource.title.toLowerCase()}</small></div><div className="summary-card summary-accent"><span>ĐANG HIỂN THỊ</span><b>{filtered.length.toLocaleString("vi-VN")}</b><small>Kết quả hiện tại</small></div><div className="summary-hint"><span className="hint-mark">✳</span><p>Dữ liệu đồng bộ trực tiếp từ các dịch vụ vận hành.</p></div></section>

      <section className="data-panel">
        <div className="table-toolbar"><div><h2>{resource.title}</h2><span>{rows.length} bản ghi</span></div><div className="toolbar-actions"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm kiếm…" /></label><button className="create-button" onClick={newRecord}>＋ Thêm mới</button></div></div>
        {notice && <div className="feedback success">✓ {notice}</div>}{error && <div className="feedback error">! {error}</div>}

        {formOpen && <form className="edit-form" onSubmit={save}><div className="edit-heading"><div><b>{editing ? `Sửa bản ghi #${editing.id}` : `Thêm ${resource.title.toLowerCase()}`}</b><span>Các trường có dấu * cần được nhập.</span></div><button type="button" className="close-form" onClick={closeForm}>×</button></div><div className="edit-grid">{resource.fields.map((field) => <label key={field}>{resource.labels[field] || field}{!optionalFields.has(field) && <i> *</i>}{resource.options?.[field] ? <select name={field} value={form[field] ?? ""} onChange={updateField} required><option value="">Chọn…</option>{resource.options[field].map((option) => <option key={option} value={option}>{labels[option] || option}</option>)}</select> : resource.types?.[field] === "textarea" ? <textarea name={field} value={form[field] ?? ""} onChange={updateField} rows="2" /> : <input name={field} type={resource.types?.[field] || "text"} value={form[field] ?? ""} onChange={updateField} required={!optionalFields.has(field)} />}</label>)}</div><div className="edit-actions"><button className="save-button" disabled={busy}>{busy ? "Đang lưu…" : "Lưu dữ liệu"}</button><button type="button" className="cancel-button" onClick={closeForm}>Hủy</button></div></form>}

        <div className="table-scroll"><table><thead><tr><th className="id-col">ID</th>{resource.columns.map((key) => <th key={key}>{resource.labels[key] || key}</th>)}<th>Thao tác</th></tr></thead><tbody>{filtered.length === 0 ? <tr><td colSpan={resource.columns.length + 2} className="empty">{busy ? "Đang tải dữ liệu…" : error ? "Không thể tải danh sách." : "Chưa có dữ liệu trong mục này."}</td></tr> : filtered.map((row) => <tr key={row.id}><td className="id-cell">#{row.id}</td>{resource.columns.map((key) => <td key={key} className={key === "trackingCode" ? "tracking-cell" : ""}>{key === "status" && resource.key === "orders" ? <select className={`status-select status-${String(row.status).toLowerCase()}`} value={row.status} disabled={busy} onChange={(event) => setStatus(row, event.target.value)}>{["PENDING", "ASSIGNED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED", "CANCELLED"].map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select> : display(row[key], key)}</td>)}<td><div className="row-actions"><button title="Chỉnh sửa" onClick={() => editRecord(row)}>✎</button><button title="Xóa" className="delete-action" onClick={() => remove(row)}>⌫</button></div></td></tr>)}</tbody></table></div>
        <div className="table-footer">Hiển thị {filtered.length} / {rows.length} bản ghi<button onClick={load} disabled={busy}>↻ Tải lại</button></div>
      </section>
      <footer className="workspace-footer">Chuyển · Hệ thống quản lý vận chuyển<span>Lab 03 · Microservices</span></footer>
    </main>
  </div>;
}
