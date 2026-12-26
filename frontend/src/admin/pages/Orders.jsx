import React, { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag, Search, RefreshCw, Eye, X, CalendarDays,
  Package, UserRound, MapPin, Phone, Mail, CreditCard,
  ChevronLeft, ChevronRight, AlertCircle, Clock3, CheckCircle2,
  Truck, Ban
} from "lucide-react";
import "./Orders.css";

const API = "http://localhost/velune/backend/api/admin/orders.php";
const PAGE_SIZE = 8;

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const money = (value) => new Intl.NumberFormat("en-LK", {
  style: "currency", currency: "LKR", maximumFractionDigits: 0
}).format(Number(value || 0));

const dateText = (value) => {
  if (!value) return "—";
  const date = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric"
  });
};

const statusClass = (status) => String(status || "pending").toLowerCase().replace(/\s+/g, "-");

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, processing: 0, completed: 0 });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [notice, setNotice] = useState("");

  const loadOrders = async () => {
    setError("");
    setRefreshing(true);
    try {
      const response = await fetch(API, {
        credentials: "include",
        headers: { Accept: "application/json" }
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) {
        throw new Error(data.message || `Unable to load orders (${response.status}).`);
      }
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setStats(data.stats || { total: 0, pending: 0, processing: 0, completed: 0 });
    } catch (err) {
      setError(err.message || "Unable to connect to the orders API.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadOrders(); }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchSearch = !term || [
        order.order_number, order.id, order.customer_name,
        order.customer_email, order.customer_phone
      ].some((value) => String(value || "").toLowerCase().includes(term));
      const status = String(order.order_status || "Pending").toLowerCase();
      const matchStatus = filter === "all" || status === filter;
      return matchSearch && matchStatus;
    });
  }, [orders, search, filter]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageOrders = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, filter]);

  const openDetails = async (order) => {
    setSelected(order);
    try {
      const response = await fetch(`${API}?id=${encodeURIComponent(order.id)}`, {
        credentials: "include", headers: { Accept: "application/json" }
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) throw new Error(data.message || "Unable to load order details.");
      setSelected(data.order || order);
    } catch (err) {
      setError(err.message || "Unable to load order details.");
    }
  };

  const updateStatus = async (order, nextStatus) => {
    setSavingId(order.id);
    setNotice("");
    setError("");
    try {
      const body = new URLSearchParams({ action: "update_status", id: String(order.id), order_status: nextStatus });
      const response = await fetch(API, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) throw new Error(data.message || "Could not update order status.");
      setOrders((current) => current.map((item) => Number(item.id) === Number(order.id)
        ? { ...item, order_status: nextStatus } : item));
      setSelected((current) => current && Number(current.id) === Number(order.id)
        ? { ...current, order_status: nextStatus } : current);
      setNotice(`Order #${order.order_number || order.id} updated to ${nextStatus}.`);
      await loadOrders();
    } catch (err) {
      setError(err.message || "Could not update order status.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="admin-page-content orders-page">
      <section className="orders-intro">
        <div>
          <p className="admin-eyebrow">ORDER & FULFILMENT</p>
          <h2>Every order, <em>thoughtfully handled.</em></h2>
          <p>Track customer purchases and manage each order through its fulfilment journey.</p>
        </div>
        <div className="orders-intro-icon"><ShoppingBag size={31} strokeWidth={1.4} /></div>
      </section>

      <section className="orders-stats">
        <article className="orders-stat-card">
          <span className="orders-stat-icon total"><ShoppingBag size={19}/></span>
          <div><small>TOTAL ORDERS</small><strong>{loading ? "—" : stats.total}</strong><span>All recorded orders</span></div>
        </article>
        <article className="orders-stat-card">
          <span className="orders-stat-icon pending"><Clock3 size={19}/></span>
          <div><small>PENDING</small><strong>{loading ? "—" : stats.pending}</strong><span>Awaiting processing</span></div>
        </article>
        <article className="orders-stat-card">
          <span className="orders-stat-icon processing"><Truck size={19}/></span>
          <div><small>PROCESSING</small><strong>{loading ? "—" : stats.processing}</strong><span>Being fulfilled</span></div>
        </article>
        <article className="orders-stat-card">
          <span className="orders-stat-icon completed"><CheckCircle2 size={19}/></span>
          <div><small>COMPLETED</small><strong>{loading ? "—" : stats.completed}</strong><span>Delivered orders</span></div>
        </article>
      </section>

      <section className="admin-panel orders-list-panel">
        <div className="orders-heading">
          <div><p className="admin-eyebrow">SALES & PURCHASES</p><h3>All orders</h3><p>Review order information and update fulfilment status.</p></div>
          <button className="orders-refresh" type="button" onClick={loadOrders} disabled={refreshing}>
            <RefreshCw size={16} className={refreshing ? "orders-spin" : ""}/> Refresh
          </button>
        </div>

        <div className="orders-toolbar">
          <label className="orders-search"><Search size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order number or customer..."/>{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={15}/></button>}</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by order status">
            <option value="all">All statuses</option>
            {STATUSES.map((status) => <option key={status} value={status.toLowerCase()}>{status}</option>)}
          </select>
        </div>

        {error && <div className="orders-message error"><AlertCircle size={16}/>{error}</div>}
        {notice && <div className="orders-message success"><CheckCircle2 size={16}/>{notice}</div>}

        <div className="admin-table-wrapper orders-table-wrapper">
          <table className="admin-table orders-table">
            <thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ORDER DATE</th><th>TOTAL</th><th>STATUS</th><th>VIEW</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="6" className="orders-empty">Loading orders...</td></tr> :
                pageOrders.length ? pageOrders.map((order) => (
                  <tr key={order.id}>
                    <td><strong className="order-number">#{order.order_number || order.id}</strong></td>
                    <td><div className="orders-customer"><span>{String(order.customer_name || "Customer").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}</span><div><strong>{order.customer_name || "Customer"}</strong><small>{order.customer_email || ""}</small></div></div></td>
                    <td>{dateText(order.order_date || order.created_at)}</td>
                    <td className="orders-amount">{money(order.total_amount)}</td>
                    <td><span className={`orders-status ${statusClass(order.order_status)}`}>{order.order_status || "Pending"}</span></td>
                    <td><button type="button" className="orders-view" onClick={() => openDetails(order)}><Eye size={15}/> Details</button></td>
                  </tr>
                )) : <tr><td colSpan="6" className="orders-empty"><ShoppingBag size={27}/><strong>{search || filter !== "all" ? "No matching orders" : "No orders available yet"}</strong><span>Orders placed by customers will appear here.</span></td></tr>}
            </tbody>
          </table>
        </div>

        <div className="orders-pagination">
          <span>Showing {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} orders</span>
          <div><button type="button" disabled={page <= 1} onClick={() => setPage(p => Math.max(1,p-1))}><ChevronLeft size={16}/> Previous</button><span>Page {page} of {pages}</span><button type="button" disabled={page >= pages} onClick={() => setPage(p => Math.min(pages,p+1))}>Next <ChevronRight size={16}/></button></div>
        </div>
      </section>

      {selected && (
        <div className="order-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <section className="order-modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
            <header className="order-modal-header"><div><p className="admin-eyebrow">VÉLUNE ORDER DETAILS</p><h3 id="order-modal-title">Order #{selected.order_number || selected.id}</h3></div><button type="button" onClick={() => setSelected(null)} aria-label="Close"><X size={20}/></button></header>
            <div className="order-modal-summary"><span className={`orders-status ${statusClass(selected.order_status)}`}>{selected.order_status || "Pending"}</span><strong>{money(selected.total_amount)}</strong><small>Order total</small></div>
            <div className="order-detail-grid">
              <div><UserRound size={17}/><span><small>CUSTOMER</small><strong>{selected.customer_name || "—"}</strong></span></div>
              <div><Mail size={17}/><span><small>EMAIL</small><strong>{selected.customer_email || "—"}</strong></span></div>
              <div><Phone size={17}/><span><small>PHONE</small><strong>{selected.customer_phone || "—"}</strong></span></div>
              <div><CalendarDays size={17}/><span><small>ORDER DATE</small><strong>{dateText(selected.order_date || selected.created_at)}</strong></span></div>
              <div className="wide"><MapPin size={17}/><span><small>DELIVERY ADDRESS</small><strong>{selected.shipping_address || selected.delivery_address || selected.address || "Not available in the order record"}</strong></span></div>
              <div><CreditCard size={17}/><span><small>PAYMENT METHOD</small><strong>{selected.payment_method || "—"}</strong></span></div>
              <div><Package size={17}/><span><small>PAYMENT STATUS</small><strong>{selected.payment_status || "—"}</strong></span></div>
            </div>
            <div className="order-status-editor"><label htmlFor="order-status-select">UPDATE ORDER STATUS</label><div><select id="order-status-select" value={selected.order_status || "Pending"} onChange={(e) => updateStatus(selected, e.target.value)} disabled={savingId === selected.id}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>{savingId === selected.id && <small>Saving...</small>}</div></div>
            <button className="order-modal-close" type="button" onClick={() => setSelected(null)}>CLOSE DETAILS</button>
          </section>
        </div>
      )}
    </div>
  );
}
