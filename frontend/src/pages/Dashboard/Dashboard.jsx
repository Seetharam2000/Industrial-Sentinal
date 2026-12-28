
import { useEffect, useState } from "react";
import {
  Truck,
  Users,
  Clock3,
  Bell,
  Activity,
  ShieldCheck,
  AlertTriangle,
  Package,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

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
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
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

        return result?.items ?? result?.[key] ?? [];
      };

      setData({
        shipments: getRecords(shipmentsResponse, "shipments"),
        suppliers: getRecords(suppliersResponse, "suppliers"),
        products: getRecords(productsResponse, "products"),
        alertsSummary: alertsResponse.data,
        riskOverview: riskResponse.data,
      });
    } catch (err) {
      console.error("Dashboard data loading failed:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load dashboard data. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const { shipments, suppliers, products, alertsSummary, riskOverview } =
    data;

  const delayedShipments = shipments.filter(
    (shipment) => shipment.status?.toLowerCase() === "delayed"
  ).length;

  const activeSuppliers = suppliers.filter(
    (supplier) => supplier.is_active
  ).length;

  const stats = [
    {
      title: "Total Shipments",
      value: shipments.length,
      icon: Truck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Suppliers",
      value: activeSuppliers,
      icon: Users,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Delayed Shipments",
      value: delayedShipments,
      icon: Clock3,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Open Alerts",
      value: alertsSummary?.active_alerts ?? 0,
      icon: Bell,
      color: "bg-red-50 text-red-600",
    },
  ];

  const riskSuppliers = riskOverview?.suppliers || [];

  const riskCounts = {
    Low: riskSuppliers.filter((s) => s.risk_category === "Low").length,
    Medium: riskSuppliers.filter((s) => s.risk_category === "Medium").length,
    High: riskSuppliers.filter(
      (s) => ["High", "Critical"].includes(s.risk_category)
    ).length,
  };

  const riskTotal = riskSuppliers.length;

  const riskDistribution = [
    {
      name: "Low Risk",
      value: riskCounts.Low,
      color: "bg-green-500",
    },
    {
      name: "Medium Risk",
      value: riskCounts.Medium,
      color: "bg-yellow-500",
    },
    {
      name: "High / Critical Risk",
      value: riskCounts.High,
      color: "bg-red-500",
    },
  ];

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getShipmentRisk = (shipment) => {
    const riskScore = Number(shipment.delay_risk_score);

    if (shipment.status?.toLowerCase() === "delayed") {
      return "High";
    }

    if (Number.isFinite(riskScore)) {
      if (riskScore >= 60) return "High";
      if (riskScore >= 30) return "Medium";
      return "Low";
    }

    return "Not assessed";
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading supply chain dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Supply Chain Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live overview of your supply chain operations and risks.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          <RefreshCw size={16} />
          Refresh Dashboard
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>
                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                Current database records
              </p>
            </div>
          );
        })}
      </section>

      {/* Additional metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Package className="text-indigo-600" size={22} />
            <div>
              <p className="text-sm text-slate-500">Total Products</p>
              <p className="text-2xl font-bold text-slate-900">
                {products.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-600" size={22} />
            <div>
              <p className="text-sm text-slate-500">Critical Open Alerts</p>
              <p className="text-2xl font-bold text-slate-900">
                {alertsSummary?.critical_open_alerts ?? 0}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Risk Overview */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h3 className="font-bold text-slate-900">
            Shipment Activity
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Current shipment status distribution
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                label: "Pending",
                value: shipments.filter(
                  (s) => s.status?.toLowerCase() === "pending"
                ).length,
              },
              {
                label: "In Transit",
                value: shipments.filter(
                  (s) => s.status?.toLowerCase() === "in_transit"
                ).length,
              },
              {
                label: "Delayed",
                value: delayedShipments,
              },
              {
                label: "Delivered",
                value: shipments.filter(
                  (s) => s.status?.toLowerCase() === "delivered"
                ).length,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-slate-50 p-4"
              >
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-lg bg-blue-50 p-4 text-blue-700">
            <Activity size={20} />
            <span className="text-sm font-medium">
              Shipment metrics are calculated from live database records.
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-bold text-slate-900">Risk Overview</h3>
          <p className="mt-1 text-sm text-slate-500">
            Supplier risk distribution
          </p>

          <div className="mt-8 space-y-6">
            {riskDistribution.map((risk) => {
              const percentage =
                riskTotal > 0
                  ? (risk.value / riskTotal) * 100
                  : 0;

              return (
                <div key={risk.name}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-600">
                      {risk.name}
                    </span>
                    <span className="font-semibold">
                      {risk.value} ({percentage.toFixed(0)}%)
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${risk.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-lg bg-blue-50 p-4">
            <div className="flex gap-2 text-blue-700">
              <ShieldCheck size={18} />
              <span className="text-sm font-semibold">
                Risk monitoring active
              </span>
            </div>
            <p className="mt-2 text-xs text-blue-600">
              Risk metrics are retrieved from the backend risk intelligence engine.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Shipments */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h3 className="font-bold text-slate-900">
            Recent Shipments
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Latest records from your shipment database
          </p>
        </div>

        {shipments.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            No shipment records available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Shipment ID</th>
                  <th className="px-6 py-4">Route</th>
                  <th className="px-6 py-4">Expected Delivery</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Risk</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {[...shipments]
                  .sort(
                    (a, b) =>
                      new Date(b.departure_date || 0) -
                      new Date(a.departure_date || 0)
                  )
                  .slice(0, 5)
                  .map((shipment) => {
                    const status =
                      shipment.status?.replaceAll("_", " ") || "Unknown";

                    const risk = getShipmentRisk(shipment);

                    return (
                      <tr
                        key={shipment.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {shipment.shipment_number || `#${shipment.id}`}
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          {shipment.origin} → {shipment.destination}
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          {formatDate(shipment.expected_delivery_date)}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              shipment.status?.toLowerCase() === "delayed"
                                ? "bg-red-50 text-red-600"
                                : shipment.status?.toLowerCase() === "delivered"
                                  ? "bg-green-50 text-green-600"
                                  : "bg-blue-50 text-blue-600"
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-semibold">
                          <span
                            className={
                              risk === "High"
                                ? "text-red-600"
                                : risk === "Medium"
                                  ? "text-yellow-600"
                                  : risk === "Low"
                                    ? "text-green-600"
                                    : "text-slate-500"
                            }
                          >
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
      </section>

      <p className="text-xs text-slate-400">
        Dashboard figures reflect the currently available database records.
        No historical growth comparisons are calculated.
      </p>
    </div>
  );
}

export default Dashboard;
