
import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  ShoppingBag,
  Wallet,
  CalendarDays,
  RefreshCw,
  Download,
  Printer,
  AlertCircle,
  CheckCircle2,
  Package
} from "lucide-react";

import "./Reports.css";

const API =
  "http://localhost/velune/backend/api/admin/reports.php";

// Format currency
const money = (value) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

// Format month
const monthName = (value) => {
  if (!value) return "";

  const [year, month] = String(value).split("-");

  const date = new Date(
    Number(year),
    Number(month) - 1,
    1
  );

  return date.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric"
  });
};

// Format date for date input
const dateInput = (date) => {
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 10);
};

export default function Reports() {
  const today = new Date();

  const [from, setFrom] = useState(
    dateInput(
      new Date(
        today.getFullYear(),
        today.getMonth() - 5,
        1
      )
    )
  );

  const [to, setTo] = useState(dateInput(today));

  const [report, setReport] = useState({
    summary: {
      total_orders: 0,
      completed_orders: 0,
      pending_orders: 0,
      revenue: 0,
      average_order_value: 0
    },
    monthly: [],
    statuses: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Load report from backend
  const loadReport = useCallback(async () => {
    if (!from || !to || from > to) {
      setError("Please select a valid date range.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const params = new URLSearchParams({
        from,
        to
      });

      const response = await fetch(
        `${API}?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok || data.success !== true) {
        throw new Error(
          data.message ||
          `Unable to load reports (${response.status}).`
        );
      }

      setReport({
        summary: data.summary || {},
        monthly: Array.isArray(data.monthly)
          ? data.monthly
          : [],
        statuses: Array.isArray(data.statuses)
          ? data.statuses
          : []
      });

    } catch (err) {
      setError(
        err.message || "Unable to connect to the reports API."
      );
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  // Chart calculations
  const maxRevenue = Math.max(
    1,
    ...report.monthly.map((item) =>
      Number(item.revenue || 0)
    )
  );

  const maxOrders = Math.max(
    1,
    ...report.monthly.map((item) =>
      Number(item.orders || 0)
    )
  );

  const totalStatusOrders = report.statuses.reduce(
    (sum, item) =>
      sum + Number(item.count || 0),
    0
  );

  // Export CSV report
  const exportCsv = () => {
    const rows = [
      ["VELUNE SALES REPORT"],
      ["Period", from, "to", to],
      [],
      ["SUMMARY"],
      ["Total orders", report.summary.total_orders || 0],
      ["Completed orders", report.summary.completed_orders || 0],
      ["Pending orders", report.summary.pending_orders || 0],
      ["Revenue (LKR)", report.summary.revenue || 0],
      [
        "Average order value (LKR)",
        report.summary.average_order_value || 0
      ],
      [],
      ["MONTHLY PERFORMANCE"],
      ["Month", "Orders", "Revenue (LKR)"],
      ...report.monthly.map((item) => [
        monthName(item.month),
        item.orders,
        item.revenue
      ]),
      [],
      ["ORDER STATUS"],
      ["Status", "Count"],
      ...report.statuses.map((item) => [
        item.status,
        item.count
      ])
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) =>
            `"${String(cell ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      `velune-sales-report-${from}-to-${to}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setNotice("Report exported successfully.");
  };

  // Summary cards
  const cards = [
    {
      title: "TOTAL REVENUE",
      value: money(report.summary.revenue),
      note: "From non-cancelled orders",
      icon: Wallet,
      tone: "revenue"
    },
    {
      title: "TOTAL ORDERS",
      value: report.summary.total_orders ?? 0,
      note: "Orders in selected period",
      icon: ShoppingBag,
      tone: "orders"
    },
    {
      title: "COMPLETED ORDERS",
      value: report.summary.completed_orders ?? 0,
      note: "Delivered / completed",
      icon: CheckCircle2,
      tone: "completed"
    },
    {
      title: "AVERAGE ORDER",
      value: money(report.summary.average_order_value),
      note: "Average order value",
      icon: TrendingUp,
      tone: "average"
    }
  ];

  return (
    <div className="admin-page-content reports-page">

      {/* INTRODUCTION */}
      <section className="reports-intro">
        <div>
          <p className="admin-eyebrow">
            BUSINESS INSIGHTS
          </p>

          <h2>
            Understand your <em>store performance.</em>
          </h2>

          <p>
            Explore sales, order activity and business
            performance across a selected period.
          </p>
        </div>

        <div className="reports-intro-icon">
          <BarChart3 size={32} strokeWidth={1.4} />
        </div>
      </section>

      {/* DATE FILTER */}
      <section className="reports-filter-panel admin-panel">

        <div className="reports-filter-title">
          <CalendarDays size={18} />

          <div>
            <strong>Report period</strong>
            <span>
              Choose a date range for your sales report.
            </span>
          </div>
        </div>

        <div className="reports-filter-controls">

          <label>
            FROM

            <input
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>

          <label>
            TO

            <input
              type="date"
              value={to}
              min={from}
              max={dateInput(today)}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="reports-apply"
            onClick={loadReport}
            disabled={
              loading ||
              !from ||
              !to ||
              from > to
            }
          >
            <RefreshCw
              size={15}
              className={loading ? "reports-spin" : ""}
            />

            Apply filters
          </button>

        </div>
      </section>

      {/* MESSAGES */}
      {error && (
        <div className="reports-message error">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {notice && (
        <div className="reports-message success">
          <CheckCircle2 size={16} />
          {notice}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <section className="reports-kpi-grid">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              className="reports-kpi-card"
              key={card.title}
            >
              <div
                className={`reports-kpi-icon ${card.tone}`}
              >
                <Icon size={20} />
              </div>

              <div>
                <small>{card.title}</small>

                <strong>
                  {loading ? "—" : card.value}
                </strong>

                <span>{card.note}</span>
              </div>
            </article>
          );
        })}

      </section>

      {/* CHARTS */}
      <section className="reports-main-grid">

        {/* MONTHLY REVENUE */}
        <article className="admin-panel reports-chart-panel">

          <div className="reports-panel-heading">
            <div>
              <p className="admin-eyebrow">
                REVENUE OVER TIME
              </p>

              <h3>Monthly sales</h3>

              <span>
                Revenue generated in each month.
              </span>
            </div>

            <TrendingUp size={21} />
          </div>

          {loading ? (
            <p className="reports-empty">
              Loading sales data...
            </p>
          ) : report.monthly.length > 0 ? (

            <div className="reports-bars">

              {report.monthly.map((item) => (
                <div
                  className="reports-bar-column"
                  key={item.month}
                  title={`${monthName(item.month)}: ${money(item.revenue)}`}
                >
                  <strong>
                    {money(item.revenue)}
                  </strong>

                  <div className="reports-bar-track">
                    <span
                      style={{
                        height: `${Math.max(
                          3,
                          Number(item.revenue || 0) /
                          maxRevenue * 100
                        )}%`
                      }}
                    />
                  </div>

                  <small>
                    {monthName(item.month)}
                  </small>
                </div>
              ))}

            </div>

          ) : (
            <p className="reports-empty">
              No sales data for this period.
            </p>
          )}

        </article>

        {/* ORDER STATUS */}
        <article className="admin-panel reports-status-panel">

          <div className="reports-panel-heading">
            <div>
              <p className="admin-eyebrow">
                ORDER FULFILMENT
              </p>

              <h3>Order status</h3>

              <span>
                Orders grouped by current status.
              </span>
            </div>

            <ShoppingBag size={21} />
          </div>

          {loading ? (
            <p className="reports-empty">
              Loading order data...
            </p>
          ) : report.statuses.length > 0 ? (

            <div className="reports-status-list">

              {report.statuses.map((item) => {
                const percent = totalStatusOrders
                  ? Number(item.count || 0) /
                    totalStatusOrders * 100
                  : 0;

                return (
                  <div
                    className="reports-status-row"
                    key={item.status}
                  >
                    <div>
                      <span>{item.status}</span>
                      <strong>{item.count}</strong>
                    </div>

                    <div className="reports-status-track">
                      <span
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}

            </div>

          ) : (
            <p className="reports-empty">
              No orders for this period.
            </p>
          )}

        </article>

      </section>

      {/* MONTHLY PERFORMANCE TABLE */}
      <section className="admin-panel reports-monthly-table">

        <div className="reports-panel-heading">
          <div>
            <p className="admin-eyebrow">
              PERIOD BREAKDOWN
            </p>

            <h3>Monthly performance</h3>

            <span>
              Order volume and revenue by month.
            </span>
          </div>

          <Package size={21} />
        </div>

        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>
              <tr>
                <th>MONTH</th>
                <th>ORDERS</th>
                <th>REVENUE</th>
                <th>ORDER VOLUME</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="4" className="reports-empty">
                    Loading...
                  </td>
                </tr>
              ) : report.monthly.length > 0 ? (

                report.monthly.map((item) => (
                  <tr key={item.month}>
                    <td>
                      <strong>
                        {monthName(item.month)}
                      </strong>
                    </td>

                    <td>{item.orders}</td>

                    <td className="reports-money">
                      {money(item.revenue)}
                    </td>

                    <td>
                      <div className="reports-mini-track">
                        <span
                          style={{
                            width: `${
                              Number(item.orders || 0) /
                              maxOrders * 100
                            }%`
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))

              ) : (
                <tr>
                  <td colSpan="4" className="reports-empty">
                    No monthly records found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>

        {/* EXPORT ACTIONS */}
        <div className="reports-actions">

          <span>
            Report period: {from} — {to}
          </span>

          <div>
            <button
              type="button"
              onClick={exportCsv}
              disabled={loading}
            >
              <Download size={15} />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => window.print()}
            >
              <Printer size={15} />
              Print report
            </button>
          </div>

        </div>

      </section>

      <footer className="reports-footer">
        © {new Date().getFullYear()} VÉLUNE SKINCARE STUDIO
        · BUSINESS REPORT
      </footer>

    </div>
  );
}
