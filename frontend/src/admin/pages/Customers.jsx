import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserRound,
  Search,
  RefreshCw,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  UserCheck,
  UserX,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import "./Customers.css";

const API = "http://localhost/velune/backend/api/admin/customers.php";
const PAGE_SIZE = 8;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
}

function initials(name) {
  return String(name || "Customer")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadCustomers = async () => {
    setError("");
    setRefreshing(true);
    try {
      const response = await fetch(API, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" }
      });
      const data = await response.json();

      if (!response.ok || data.success !== true) {
        throw new Error(data.message || `Unable to load customers (${response.status}).`);
      }

      setCustomers(Array.isArray(data.customers) ? data.customers : []);
      setStats(data.stats || { total: 0, active: 0, inactive: 0 });
    } catch (err) {
      setError(err.message || "Unable to connect to the customers API.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesSearch = !term || [
        customer.full_name,
        customer.email,
        customer.phone,
        customer.address
      ].some((value) => String(value || "").toLowerCase().includes(term));

      const status = String(customer.status || "active").toLowerCase();
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && status === "active") ||
        (statusFilter === "inactive" && status !== "active");

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));
  const visibleCustomers = filteredCustomers.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const viewCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setDetailLoading(true);
    try {
      const response = await fetch(`${API}?id=${encodeURIComponent(customer.id)}`, {
        credentials: "include",
        headers: { Accept: "application/json" }
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) {
        throw new Error(data.message || "Unable to load customer details.");
      }
      setSelectedCustomer(data.customer || customer);
    } catch (err) {
      setError(err.message || "Unable to load customer details.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="admin-page-content customers-page">
      <section className="customers-intro">
        <div>
          <p className="admin-eyebrow">CUSTOMER RELATIONSHIPS</p>
          <h2>People who make <em>VÉLUNE.</em></h2>
          <p>View your registered customers and their account information.</p>
        </div>
        <div className="customers-intro-icon"><Users size={30} strokeWidth={1.4} /></div>
      </section>

      <section className="customers-stats">
        <article className="customers-stat-card">
          <span className="customers-stat-icon sage"><Users size={19} /></span>
          <div><small>TOTAL CUSTOMERS</small><strong>{loading ? "—" : stats.total}</strong><span>Registered accounts</span></div>
        </article>
        <article className="customers-stat-card">
          <span className="customers-stat-icon green"><UserCheck size={19} /></span>
          <div><small>ACTIVE ACCOUNTS</small><strong>{loading ? "—" : stats.active}</strong><span>Currently active</span></div>
        </article>
        <article className="customers-stat-card">
          <span className="customers-stat-icon muted"><UserX size={19} /></span>
          <div><small>INACTIVE ACCOUNTS</small><strong>{loading ? "—" : stats.inactive}</strong><span>Not currently active</span></div>
        </article>
      </section>

      <section className="admin-panel customers-list-panel">
        <div className="customers-list-heading">
          <div>
            <p className="admin-eyebrow">CUSTOMER DIRECTORY</p>
            <h3>Registered customers</h3>
            <p>Search and view customer account details.</p>
          </div>
          <button
            type="button"
            className="customers-refresh"
            onClick={loadCustomers}
            disabled={refreshing}
            aria-label="Refresh customers"
            title="Refresh customers"
          >
            <RefreshCw size={17} className={refreshing ? "customers-spinning" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="customers-toolbar">
          <label className="customers-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone..."
              aria-label="Search customers"
            />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={15} /></button>}
          </label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter customers by status">
            <option value="all">All accounts</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {error && (
          <div className="customers-error"><AlertCircle size={17} /><span>{error}</span></div>
        )}

        <div className="admin-table-wrapper customers-table-wrapper">
          <table className="admin-table customers-table">
            <thead>
              <tr>
                <th>CUSTOMER</th>
                <th>EMAIL ADDRESS</th>
                <th>PHONE</th>
                <th>JOINED DATE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="customers-empty">Loading customer records...</td></tr>
              ) : visibleCustomers.length ? (
                visibleCustomers.map((customer) => {
                  const status = String(customer.status || "active").toLowerCase();
                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-name-cell">
                          <span className="customer-avatar">{initials(customer.full_name)}</span>
                          <span><strong>{customer.full_name || "Unnamed customer"}</strong><small>Customer ID #{customer.id}</small></span>
                        </div>
                      </td>
                      <td>{customer.email || "—"}</td>
                      <td>{customer.phone || "—"}</td>
                      <td>{formatDate(customer.created_at)}</td>
                      <td><span className={`customer-status ${status === "active" ? "is-active" : "is-inactive"}`}>{customer.status || "Active"}</span></td>
                      <td>
                        <button type="button" className="customer-view-button" onClick={() => viewCustomer(customer)}>
                          <Eye size={15} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan="6" className="customers-empty">
                  <Users size={26} />
                  <strong>{search || statusFilter !== "all" ? "No matching customers" : "No customers registered yet"}</strong>
                  <span>{search || statusFilter !== "all" ? "Try changing your search or filter." : "Customer accounts will appear here when registered."}</span>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="customers-table-footer">
          <span>Showing {filteredCustomers.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filteredCustomers.length)} of {filteredCustomers.length} customers</span>
          <div>
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}><ChevronLeft size={16} /> Previous</button>
            <span>Page {page} of {totalPages}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages}>Next <ChevronRight size={16} /></button>
          </div>
        </div>
      </section>

      {selectedCustomer && (
        <div className="customer-detail-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedCustomer(null);
        }}>
          <section className="customer-detail-modal" role="dialog" aria-modal="true" aria-labelledby="customer-detail-title">
            <div className="customer-detail-header">
              <div><p className="admin-eyebrow">CUSTOMER PROFILE</p><h3 id="customer-detail-title">Account details</h3></div>
              <button type="button" onClick={() => setSelectedCustomer(null)} aria-label="Close details"><X size={20} /></button>
            </div>
            {detailLoading ? <p className="customer-detail-loading">Loading customer details...</p> : (
              <>
                <div className="customer-detail-person">
                  <span className="customer-detail-avatar">{initials(selectedCustomer.full_name)}</span>
                  <div><h4>{selectedCustomer.full_name || "Unnamed customer"}</h4><span>Customer ID #{selectedCustomer.id}</span></div>
                </div>
                <div className="customer-detail-fields">
                  <div><Mail size={17} /><span><small>EMAIL ADDRESS</small><strong>{selectedCustomer.email || "Not provided"}</strong></span></div>
                  <div><Phone size={17} /><span><small>PHONE NUMBER</small><strong>{selectedCustomer.phone || "Not provided"}</strong></span></div>
                  <div><MapPin size={17} /><span><small>ADDRESS</small><strong>{selectedCustomer.address || "Not provided"}</strong></span></div>
                  <div><CalendarDays size={17} /><span><small>REGISTERED ON</small><strong>{formatDate(selectedCustomer.created_at)}</strong></span></div>
                </div>
                <div className="customer-detail-status">
                  <span>Account status</span>
                  <strong className={String(selectedCustomer.status || "active").toLowerCase() === "active" ? "is-active" : "is-inactive"}>{selectedCustomer.status || "Active"}</strong>
                </div>
              </>
            )}
            <button type="button" className="customer-detail-close" onClick={() => setSelectedCustomer(null)}>CLOSE</button>
          </section>
        </div>
      )}
    </div>
  );
}
