
import { useEffect, useState, lazy, Suspense } from "react";
import {
  Truck,
  Users,
  Clock3,
  Bell,
  AlertTriangle,
  Package,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  CalendarDays,
  CircleCheck,
  LoaderCircle,
  Radio,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const DashboardCharts = lazy(() => import("./DashboardCharts"));

const LABEL =
  "text-[10px] font-semibold uppercase tracking-[0.15em] text-[#89959E]";

const riskColorMap = {
  High: "text-[#E05D5D]",
  Medium: "text-[#E5A33A]",
  Low: "text-[#36B6A5]",
  "Not assessed": "text-[#89959E]",
};

function Dashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState({
    shipments: [],
    suppliers: [],
    products: [],
    alertsSummary: null,
    riskOverview: null,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardData = async (initial = false) => {
    try {
      if (initial) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [
        shipmentsResponse,
        suppliersResponse,
        productsResponse,
        alertsResponse,
        riskResponse,
      ] = await Promise.all([
        api.get("/shipments/"),
        api.get("/suppliers/"),
        api.get("/products/"),
        api.get("/alerts/summary"),
        api.get("/risk-intelligence/overview"),
      ]);

      const getRecords = (response, key) => {
        const result = response.data;

        if (Array.isArray(result)) return result;

        const payload = result?.data ?? result;

        if (Array.isArray(payload)) return payload;

        return payload?.items ?? payload?.[key] ?? [];
      };

      setData({
        shipments: getRecords(shipmentsResponse, "shipments"),
        suppliers: getRecords(suppliersResponse, "suppliers"),
        products: getRecords(productsResponse, "products"),
        alertsSummary: alertsResponse.data?.data ?? alertsResponse.data,
        riskOverview: riskResponse.data?.data ?? riskResponse.data,
      });
    } catch (err) {
      console.error("Dashboard data loading failed:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load dashboard data. Check the backend connection."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(true);
  }, []);

  const {
    shipments,
    suppliers,
    products,
    alertsSummary,
    riskOverview,
  } = data;

  const delayedShipments = shipments.filter(
    (shipment) => shipment.status?.toLowerCase() === "delayed"
  ).length;

  const activeSuppliers = suppliers.filter(
    (supplier) => supplier.is_active
  ).length;

  const criticalAlerts = alertsSummary?.critical_open_alerts ?? 0;
  const activeAlerts = alertsSummary?.active_alerts ?? 0;

  const riskSuppliers = riskOverview?.suppliers || [];

  const recentShipments = [...shipments]
    .sort(
      (a, b) =>
        new Date(b.departure_date || 0) -
        new Date(a.departure_date || 0)
    )
    .slice(0, 5);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getShipmentRisk = (shipment) => {
    const score = Number(shipment.delay_risk_score);

    if (shipment.status?.toLowerCase() === "delayed") return "High";

    if (Number.isFinite(score)) {
      if (score >= 60) return "High";
      if (score >= 30) return "Medium";
      return "Low";
    }

    return "Not assessed";
  };

  const stats = [
    {
      title: "Total Shipments",
      value: shipments.length,
      description: "All registered shipments",
      icon: Truck,
      color: "text-[#36B6A5]",
      path: "/shipments",
    },
    {
      title: "Active Suppliers",
      value: activeSuppliers,
      description: "Currently operational",
      icon: Users,
      color: "text-[#9CA3AF]",
      path: "/suppliers",
    },
    {
      title: "Delayed Shipments",
      value: delayedShipments,
      description: "Require attention",
      icon: Clock3,
      color: "text-[#E5A33A]",
      path: "/shipments",
    },
    {
      title: "Open Alerts",
      value: activeAlerts,
      description: "Unresolved incidents",
      icon: Bell,
      color: "text-[#E05D5D]",
      path: "/alerts",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4">
        <LoaderCircle
          className="animate-spin text-[#36B6A5]"
          size={32}
        />

        <div className="text-center">
          <p className="text-sm font-semibold text-[#E5E7EB]">
            Loading operational intelligence
          </p>

          <p className="mt-1 text-xs text-[#687580]">
            Connecting to FORGEIQ services...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <AlertTriangle
          className="mx-auto text-[#E05D5D]"
          size={30}
        />

        <h2 className="mt-4 text-lg font-bold text-[#E5E7EB]">
          Dashboard unavailable
        </h2>

        <p className="mt-2 text-sm text-[#E05D5D]">
          {error}
        </p>

        <button
          onClick={() => fetchDashboardData(true)}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#36B6A5] px-5 py-2.5 text-sm font-semibold text-[#09110F] transition hover:bg-[#48C9B7]"
        >
          <RefreshCw size={15} />
          Retry connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-9 pb-8 text-[#E5E7EB]">

      {/* PAGE HEADING */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#36B6A5]" />

            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#36B6A5]">
              Live Operations
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            Industrial Control Tower
          </h1>

          <p className="mt-2 text-xs leading-5 text-[#89959E] md:text-sm">
            Real-time visibility into shipments, suppliers and operational risk.
          </p>
        </div>

        <button
          onClick={() => fetchDashboardData(false)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-[#303940] px-4 py-2.5 text-xs font-semibold text-[#D1D5DB] transition hover:border-[#36B6A5]/50 hover:text-[#48C9B7] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin text-[#36B6A5]" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh Data"}
        </button>
      </section>

      {/* SYSTEM STATUS */}

      <section className="flex flex-wrap items-center justify-between gap-3 border-y border-[#303940] py-3">
        <div className="flex items-center gap-2.5">
          <Radio size={16} className="text-[#36B6A5]" />

          <span className="text-xs font-semibold text-[#D1D5DB]">
            Backend connection operational
          </span>

          <span className="hidden text-xs text-[#687580] sm:inline">
            · Dashboard metrics retrieved from live database records
          </span>
        </div>

        <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#36B6A5]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#36B6A5]" />
          System Online
        </span>
      </section>

      {/* KPI METRICS */}

      <section className="grid grid-cols-2 gap-y-7 md:grid-cols-4 md:gap-y-0">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.title}
              onClick={() => navigate(stat.path)}
              className={`group text-left transition hover:bg-white/[0.02] md:px-5 ${
                index % 2 === 0 ? "border-r border-[#303940] pr-4" : "pl-4"
              } ${
                index > 1 ? "pt-6 md:pt-0" : ""
              } ${
                index > 0 ? "md:border-l md:border-r-0 md:pl-6" : "md:pl-0"
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon size={15} className={stat.color} />

                <p className={LABEL}>
                  {stat.title}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="text-3xl font-bold tracking-tight text-white">
                  {stat.value}
                </span>

                <ArrowUpRight
                  size={16}
                  className="text-[#687580] transition group-hover:text-[#36B6A5]"
                />
              </div>

              <p className="mt-1 text-[11px] text-[#89959E]">
                {stat.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* SECONDARY METRICS */}

      <section className="flex flex-wrap items-center gap-x-12 gap-y-5 border-y border-[#303940] py-5">
        <button
          onClick={() => navigate("/products")}
          className="group flex items-center gap-3 text-left"
        >
          <Package size={19} className="text-[#36B6A5]" />

          <div>
            <p className={LABEL}>Total Products</p>

            <p className="mt-1 text-xl font-bold text-white">
              {products.length}
            </p>
          </div>

          <ArrowRight
            size={14}
            className="text-[#687580] transition group-hover:text-[#36B6A5]"
          />
        </button>

        <div className="hidden h-9 border-l border-[#303940] sm:block" />

        <button
          onClick={() => navigate("/alerts")}
          className="group flex items-center gap-3 text-left"
        >
          <AlertTriangle size={19} className="text-[#E05D5D]" />

          <div>
            <p className={LABEL}>Critical Open Alerts</p>

            <p className="mt-1 text-xl font-bold text-white">
              {criticalAlerts}
            </p>
          </div>

          <ArrowRight
            size={14}
            className="text-[#687580] transition group-hover:text-[#E05D5D]"
          />
        </button>
      </section>

      {/* ANALYTICS - LAZY LOADED */}

      <Suspense
        fallback={
          <section className="border-y border-[#303940] py-8 text-center">
            <LoaderCircle
              size={22}
              className="mx-auto animate-spin text-[#36B6A5]"
            />

            <p className="mt-3 text-xs text-[#89959E]">
              Loading operational analytics...
            </p>
          </section>
        }
      >
        <DashboardCharts
          shipments={shipments}
          riskSuppliers={riskSuppliers}
          navigate={navigate}
        />
      </Suspense>

      {/* OPERATIONAL ATTENTION */}

      <section>
        <div className="mb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#36B6A5]">
            Monitoring
          </p>

          <h2 className="mt-1 text-lg font-bold text-white">
            Operational Attention
          </h2>
        </div>

        <div className="divide-y divide-[#303940] border-y border-[#303940]">

          {/* DELAYED SHIPMENTS */}

          <div className="flex items-start gap-4 py-5">
            <Clock3
              size={19}
              className="mt-0.5 shrink-0 text-[#E5A33A]"
            />

            <div className="flex-1">
              <h3 className="text-sm font-bold text-[#E5A33A]">
                Delayed Shipment Attention
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#C5CDD3]">
                {delayedShipments > 0
                  ? `${delayedShipments} shipment(s) currently have delayed status. Review tracking and delivery progress.`
                  : "No delayed shipments are currently recorded."}
              </p>
            </div>

            <button
              onClick={() => navigate("/shipments")}
              className="shrink-0 text-xs font-semibold text-[#E5A33A] transition hover:text-white"
            >
              Review <ArrowRight size={13} className="inline" />
            </button>
          </div>

          {/* ALERT CENTRE */}

          <div className="flex items-start gap-4 py-5">
            <AlertTriangle
              size={19}
              className="mt-0.5 shrink-0 text-[#E05D5D]"
            />

            <div className="flex-1">
              <h3 className="text-sm font-bold text-[#E05D5D]">
                Alert Centre
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#C5CDD3]">
                {activeAlerts > 0
                  ? `${activeAlerts} active alert(s) require review. ${criticalAlerts} are classified as critical.`
                  : "There are currently no open alerts requiring attention."}
              </p>
            </div>

            <button
              onClick={() => navigate("/alerts")}
              className="shrink-0 text-xs font-semibold text-[#E05D5D] transition hover:text-white"
            >
              View Alerts <ArrowRight size={13} className="inline" />
            </button>
          </div>
        </div>
      </section>

      {/* RECENT SHIPMENTS */}

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#36B6A5]">
              Latest Records
            </p>

            <h2 className="mt-1 text-lg font-bold text-white">
              Recent Shipments
            </h2>

            <p className="mt-1 text-xs text-[#89959E]">
              Latest shipment records from the database
            </p>
          </div>

          <button
            onClick={() => navigate("/shipments")}
            className="text-xs font-semibold text-[#48C9B7] transition hover:text-white"
          >
            View All <ArrowRight size={13} className="inline" />
          </button>
        </div>

        {shipments.length === 0 ? (
          <div className="border-y border-[#303940] py-12 text-center">
            <Truck size={30} className="mx-auto text-[#687580]" />

            <p className="mt-3 text-sm text-[#89959E]">
              No shipment records available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border-y border-[#303940]">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-[#303940] text-[9px] font-bold uppercase tracking-[0.15em] text-[#89959E]">
                  <th className="px-5 py-4">Shipment</th>
                  <th className="px-5 py-4">Route</th>
                  <th className="px-5 py-4">Expected Delivery</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Risk Level</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#303940]">
                {recentShipments.map((shipment) => {
                  const status =
                    shipment.status?.replaceAll("_", " ") || "Unknown";

                  const normalizedStatus =
                    shipment.status?.toLowerCase();

                  const risk = getShipmentRisk(shipment);

                  const statusStyle =
                    normalizedStatus === "delayed"
                      ? "text-[#E05D5D]"
                      : normalizedStatus === "delivered"
                        ? "text-[#36B6A5]"
                        : normalizedStatus === "cancelled"
                          ? "text-[#9CA3AF]"
                          : normalizedStatus === "pending"
                            ? "text-[#E5A33A]"
                            : normalizedStatus === "in_transit"
                              ? "text-[#48C9B7]"
                              : "text-[#9CA3AF]";

                  const riskColor =
                    riskColorMap[risk] || "text-[#89959E]";

                  const riskDot =
                    risk === "High"
                      ? "bg-[#E05D5D]"
                      : risk === "Medium"
                        ? "bg-[#E5A33A]"
                        : risk === "Low"
                          ? "bg-[#36B6A5]"
                          : "bg-[#687580]";

                  return (
                    <tr
                      key={shipment.id}
                      className="transition hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4">
                        <div className="text-xs font-semibold text-[#E5E7EB]">
                          {shipment.shipment_number || `#${shipment.id}`}
                        </div>

                        <div className="mt-1 text-[10px] text-[#687580]">
                          ID: {shipment.id}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-[#D1D5DB]">
                          <MapPin size={13} className="text-[#687580]" />
                          {shipment.origin || "—"}
                        </div>

                        <div className="ml-5 mt-1 text-[11px] text-[#89959E]">
                          → {shipment.destination || "—"}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-[#C5CDD3]">
                          <CalendarDays size={13} className="text-[#687580]" />
                          {formatDate(shipment.expected_delivery_date)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`text-[10px] font-bold capitalize ${statusStyle}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-2 text-xs font-semibold ${riskColor}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${riskDot}`}
                          />
                          {risk}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="text-[10px] text-[#89959E]">
            Showing {recentShipments.length} of {shipments.length} shipments
          </span>

          <span className="flex items-center gap-1.5 text-[10px] text-[#36B6A5]">
            <CircleCheck size={12} />
            Live database records
          </span>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#303940] pt-4">
        <div className="flex items-center gap-2 text-[10px] text-[#89959E]">
          <CircleCheck size={13} className="text-[#36B6A5]" />
          FORGEIQ · Industrial Intelligence
        </div>

        <span className="text-[10px] tracking-[0.12em] text-[#687580]">
          INDUSTRIAL CONTROL TOWER · V1.0.0
        </span>
      </footer>
    </div>
  );
}

export default Dashboard;
