
import React, { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingBag,
  BarChart3,
  Menu,
  ChevronDown,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  UserRound,
  LogOut,
  CalendarDays,
  Droplet,
  Plus,
  Eye
} from "lucide-react";

import "./AdminDashboard.css";

import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import Reports from "./pages/Reports";

const API = "http://localhost/velune/backend/api/admin";

// SIDEBAR
function AdminSidebar({
  activePage,
  setActivePage,
  menuOpen,
  setMenuOpen
}) {
  const links = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Products", icon: Package },
    { name: "Customers", icon: Users },
    { name: "Orders", icon: ShoppingBag },
    { name: "Reports", icon: BarChart3 }
  ];

  return (
    <>
      {menuOpen && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${
          menuOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="admin-brand">
          <span className="admin-brand-symbol">✳</span>
          <h2>VÉLUNE</h2>
          <span>SKINCARE STUDIO</span>
        </div>

        <div className="sidebar-label">
          WORKSPACE
        </div>

        <nav className="admin-navigation">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <button
                key={link.name}
                type="button"
                className={`admin-nav-link ${
                  activePage === link.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(link.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} strokeWidth={1.7} />

                <span>{link.name}</span>

                {activePage === link.name && (
                  <span className="nav-active-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-care-card">
            <Droplet size={22} strokeWidth={1.5} />

            <p>
              Thoughtful care starts with the little things.
            </p>

            <span>THE VÉLUNE PHILOSOPHY</span>
          </div>

          <button
            type="button"
            className="admin-logout"
            onClick={async () => {
              try {
                await fetch(`${API}/admin_logout.php`, {
                  method: "POST",
                  credentials: "include"
                });
              } catch (error) {
                console.error("Logout error:", error);
              } finally {
                window.location.href = "/shop?login=1";
              }
            }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// HEADER
function AdminHeader({ activePage, setMenuOpen }) {
  const [admin, setAdmin] = useState({
    name: "VÉLUNE Administrator",
    email: ""
  });

  useEffect(() => {
    let cancelled = false;

    fetch(`${API}/admin_check.php`, {
      credentials: "include"
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to verify administrator.");
        }

        return response.json();
      })
      .then((data) => {
        if (!cancelled && data.success && data.admin) {
          setAdmin({
            name: data.admin.name || "Administrator",
            email: data.admin.email || ""
          });
        }
      })
      .catch((error) => {
        console.error("Admin check:", error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          type="button"
          className="admin-menu-button"
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={21} />
        </button>

        <div>
          <p className="admin-breadcrumb">
            VÉLUNE / ADMIN
          </p>

          <h1>{activePage}</h1>
        </div>
      </div>

      <div className="admin-header-right admin-header-actions">
        <div className="admin-date">
          <CalendarDays size={16} />

          <span>
            {new Date().toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            })}
          </span>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">
            <UserRound size={20} />
          </div>

          <div className="admin-profile-info">
            <strong>{admin.name}</strong>
            <span>Administrator</span>
          </div>

          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  );
}

// OVERVIEW
function Overview() {
  const [stats, setStats] = useState({
    customers: 0,
    products: 0,
    active_products: 0,
    orders: 0,
    total_order_value: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API}/dashboard_stats.php`, {
      credentials: "include",
      headers: {
        Accept: "application/json"
      }
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load dashboard.");
        }

        return response.json();
      })
      .then((data) => {
        if (!cancelled && data.success) {
          setStats((previous) => ({
            ...previous,
            ...(data.stats || {})
          }));

          setRecentOrders(
            Array.isArray(data.recent_orders)
              ? data.recent_orders
              : []
          );
        }
      })
      .catch((error) => {
        console.error("Dashboard error:", error);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      maximumFractionDigits: 0
    }).format(Number(amount || 0));

  const navigateTo = (page) => {
    window.dispatchEvent(
      new CustomEvent("admin-navigate", {
        detail: page
      })
    );
  };

  const statCards = [
    {
      title: "Total Customers",
      value: stats.customers,
      icon: Users,
      note: "Registered customers",
      color: "sage"
    },
    {
      title: "Total Products",
      value: stats.products,
      icon: Package,
      note: `${stats.active_products} active products`,
      color: "peach"
    },
    {
      title: "Total Orders",
      value: stats.orders,
      icon: ShoppingBag,
      note: "All recorded orders",
      color: "lavender"
    },
    {
      title: "Total Revenue",
      value: formatMoney(stats.total_order_value),
      icon: DollarSign,
      note: "Recorded order value",
      color: "sand"
    }
  ];

  return (
    <div className="admin-page-content">

      {/* WELCOME */}
      <section className="admin-welcome">
        <div>
          <p className="admin-eyebrow">
            YOUR BUSINESS AT A GLANCE
          </p>

          <h2>
            Welcome to your <em>workspace.</em>
          </h2>

          <p>
            A little overview of everything happening at VÉLUNE today.
          </p>
        </div>

        <div className="welcome-decoration">
          <Droplet size={43} strokeWidth={1} />
        </div>
      </section>

      {/* STATISTICS */}
      <section className="admin-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              className="admin-stat-card"
              key={card.title}
            >
              <div className="stat-card-top">
                <span>{card.title}</span>

                <div className={`stat-icon ${card.color}`}>
                  <Icon size={20} strokeWidth={1.7} />
                </div>
              </div>

              <h3>
                {loading ? "..." : card.value}
              </h3>

              <p>
                <span className="stat-note-icon">
                  <TrendingUp size={14} />
                </span>

                {card.note}
              </p>
            </article>
          );
        })}
      </section>

      {/* RECENT ORDERS AND QUICK ACCESS */}
      <section className="admin-content-grid">

        <div className="admin-panel recent-orders-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">
                CUSTOMER ACTIVITY
              </p>

              <h3>Recent orders</h3>
            </div>

            <button
              type="button"
              className="admin-text-button"
              onClick={() => navigateTo("Orders")}
            >
              VIEW ALL <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        #{order.order_number || order.id}
                      </td>

                      <td>
                        {order.customer_name || "-"}
                      </td>

                      <td>
                        {order.order_date
                          ? new Date(
                              order.order_date
                            ).toLocaleDateString()
                          : "-"}
                      </td>

                      <td>
                        {formatMoney(order.total_amount)}
                      </td>

                      <td>
                        <span
                          className={`order-status ${
                            String(
                              order.order_status || ""
                            ).toLowerCase()
                          }`}
                        >
                          {order.order_status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="empty-table"
                    >
                      <ShoppingBag size={25} />

                      <span>
                        No orders available yet.
                      </span>

                      <small>
                        Customer purchases will appear here.
                      </small>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="admin-panel quick-actions-panel">
          <p className="admin-eyebrow">
            QUICK ACCESS
          </p>

          <h3>Manage your store</h3>

          <div className="quick-action-list">

            <button
              type="button"
              onClick={() => navigateTo("Products")}
            >
              <span className="quick-action-icon">
                <Plus size={19} />
              </span>

              <span>
                <strong>Add new product</strong>
                <small>
                  Introduce a new skincare essential
                </small>
              </span>

              <ArrowUpRight size={17} />
            </button>

            <button
              type="button"
              onClick={() => navigateTo("Customers")}
            >
              <span className="quick-action-icon">
                <Users size={19} />
              </span>

              <span>
                <strong>View customers</strong>
                <small>
                  Explore your customer list
                </small>
              </span>

              <ArrowUpRight size={17} />
            </button>

            <button
              type="button"
              onClick={() => navigateTo("Reports")}
            >
              <span className="quick-action-icon">
                <BarChart3 size={19} />
              </span>

              <span>
                <strong>Sales reports</strong>
                <small>
                  Review your store performance
                </small>
              </span>

              <ArrowUpRight size={17} />
            </button>

          </div>
        </div>

      </section>

      {/* BOTTOM INFORMATION */}
      <section className="admin-bottom-grid">

        <div className="admin-panel admin-insight-card">
          <div className="insight-icon">
            <TrendingUp size={22} />
          </div>

          <div>
            <p className="admin-eyebrow">
              STORE OVERVIEW
            </p>

            <h3>
              Your VÉLUNE journey, in numbers.
            </h3>

            <p>
              Monitor your products, customers and orders
              from one place. Your dashboard updates using
              your connected database.
            </p>
          </div>
        </div>

        <div className="admin-panel inventory-summary">
          <div className="inventory-heading">
            <div>
              <p className="admin-eyebrow">
                PRODUCT COLLECTION
              </p>

              <h3>Inventory summary</h3>
            </div>

            <Package size={21} />
          </div>

          <div className="inventory-number">
            {loading ? "..." : stats.active_products}

            <span>Active products</span>
          </div>

          <p className="inventory-caption">
            Manage your skincare collection and product availability.
          </p>
        </div>

      </section>

      <div className="admin-dashboard-footer">
        <span>
          © {new Date().getFullYear()} VÉLUNE SKINCARE STUDIO
        </span>

        <span>
          MADE WITH CARE, FOR YOUR EVERYDAY.
        </span>
      </div>

    </div>
  );
}

// MAIN ADMIN DASHBOARD
export default function AdminDashboard() {
  const [activePage, setActivePage] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  // Support navigation from Overview quick actions
  useEffect(() => {
    const navigate = (event) => {
      const allowedPages = [
        "Overview",
        "Products",
        "Customers",
        "Orders",
        "Reports"
      ];

      if (allowedPages.includes(event.detail)) {
        setActivePage(event.detail);
        setMenuOpen(false);
      }
    };

    window.addEventListener("admin-navigate", navigate);

    return () => {
      window.removeEventListener("admin-navigate", navigate);
    };
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case "Overview":
        return <Overview />;

      case "Products":
        return <Products />;

      case "Customers":
        return <Customers />;

      case "Orders":
        return <Orders />;

      case "Reports":
        return <Reports />;

      default:
        return <Overview />;
    }
  };

  return (
    <div className="admin-layout">

      <AdminSidebar
        activePage={activePage}
        setActivePage={setActivePage}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="admin-main">

        <AdminHeader
          activePage={activePage}
          setMenuOpen={setMenuOpen}
        />

        {renderPage()}

      </main>
    </div>
  );
}
