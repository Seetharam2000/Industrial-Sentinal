
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Bell,
  AlertTriangle,
  CheckCircle,
  Clock,
  ShieldAlert,
} from "lucide-react";
import api from "../../services/api";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError("");

      const [alertsResponse, summaryResponse] = await Promise.all([
        api.get("/alerts/"),
        api.get("/alerts/summary"),
      ]);

      setAlerts(
        Array.isArray(alertsResponse.data)
          ? alertsResponse.data
          : alertsResponse.data?.items || []
      );

      setSummary(summaryResponse.data);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load alerts. Check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const updateStatus = async (alertId, newStatus) => {
    try {
      setUpdatingId(alertId);

      await api.patch(`/alerts/${alertId}`, {
        status: newStatus,
      });

      await fetchAlerts();
    } catch (err) {
      console.error("Failed to update alert:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to update alert status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const severityStyle = {
    low: "bg-blue-100 text-blue-700",
    medium: "bg-amber-100 text-amber-700",
    high: "bg-orange-100 text-orange-700",
    critical: "bg-red-100 text-red-700",
  };

  const statusStyle = {
    open: "bg-red-100 text-red-700",
    acknowledged: "bg-amber-100 text-amber-700",
    resolved: "bg-green-100 text-green-700",
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Alert Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review, monitor and manage supply chain alerts.
          </p>
        </div>

        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border bg-white p-10 text-center text-slate-500">
          Loading alert records...
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
              title="Total Alerts"
              value={summary?.total_alerts ?? 0}
              icon={<Bell size={22} />}
              style="bg-blue-50 text-blue-600"
            />

            <SummaryCard
              title="Active Alerts"
              value={summary?.active_alerts ?? 0}
              icon={<Clock size={22} />}
              style="bg-amber-50 text-amber-600"
            />

            <SummaryCard
              title="Critical Open Alerts"
              value={summary?.critical_open_alerts ?? 0}
              icon={<ShieldAlert size={22} />}
              style="bg-red-50 text-red-600"
            />

            <SummaryCard
              title="Resolved Alerts"
              value={summary?.status_breakdown?.resolved ?? 0}
              icon={<CheckCircle size={22} />}
              style="bg-green-50 text-green-600"
            />
          </div>

          {/* Severity breakdown */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
            {["low", "medium", "high", "critical"].map((severity) => (
              <div key={severity}>
                <p className="text-sm capitalize text-slate-500">
                  {severity} Severity
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {summary?.severity_breakdown?.[severity] ?? 0}
                </p>
              </div>
            ))}
          </div>

          {/* Alerts table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-semibold text-slate-900">
                All Alerts
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review alerts and update their status.
              </p>
            </div>

            {alerts.length === 0 ? (
              <div className="p-10 text-center text-slate-500">
                No alerts found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Alert</th>
                      <th className="px-5 py-4">Severity</th>
                      <th className="px-5 py-4">Target</th>
                      <th className="px-5 py-4">Created</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {alerts.map((alert) => (
                      <tr key={alert.id} className="hover:bg-slate-50">
                        <td className="min-w-64 px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {alert.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {alert.message}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            ID: {alert.id} · {alert.alert_type}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              severityStyle[alert.severity] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {alert.severity}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {alert.shipment_id
                            ? `Shipment #${alert.shipment_id}`
                            : alert.supplier_id
                              ? `Supplier #${alert.supplier_id}`
                              : "—"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {formatDate(alert.created_at)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              statusStyle[alert.status] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {alert.status}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <select
                            value={alert.status}
                            disabled={updatingId === alert.id}
                            onChange={(event) =>
                              updateStatus(alert.id, event.target.value)
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 disabled:opacity-50"
                          >
                            <option value="open">Open</option>
                            <option value="acknowledged">
                              Acknowledged
                            </option>
                            <option value="resolved">Resolved</option>
                          </select>

                          {updatingId === alert.id && (
                            <p className="mt-1 text-xs text-slate-400">
                              Updating...
                            </p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon, style }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <div className={`rounded-lg p-3 ${style}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Alerts;
