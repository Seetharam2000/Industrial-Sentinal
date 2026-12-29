
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Search,
  Filter,
  Activity,
  ChevronRight,
  X,
  CalendarDays,
  Truck,
  Users,
  CircleAlert,
  LoaderCircle,
  Check,
} from "lucide-react";
import api from "../../services/api";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAlert, setSelectedAlert] = useState(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError("");

      const [alertsResponse, summaryResponse] = await Promise.all([
        api.get("/alerts/"),
        api.get("/alerts/summary"),
      ]);

      const records = alertsResponse.data;

      setAlerts(
        Array.isArray(records)
          ? records
          : records?.items ?? records?.alerts ?? []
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
      setError("");

      await api.patch(`/alerts/${alertId}`, {
        status: newStatus,
      });

      await fetchAlerts();

      setSelectedAlert((current) =>
        current?.id === alertId
          ? { ...current, status: newStatus }
          : current
      );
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

  const severityConfig = {
    low: {
      label: "Low",
      style: "border-[#46535C] bg-[#20272D] text-[#9CA3AF]",
      dot: "bg-[#9CA3AF]",
      bar: "bg-[#9CA3AF]",
      icon: <Bell size={17} />,
    },
    medium: {
      label: "Medium",
      style: "border-[#E5A33A]/30 bg-[#E5A33A]/10 text-[#E5A33A]",
      dot: "bg-[#E5A33A]",
      bar: "bg-[#E5A33A]",
      icon: <Clock size={17} />,
    },
    high: {
      label: "High",
      style: "border-[#E5A33A]/40 bg-[#E5A33A]/15 text-[#E5A33A]",
      dot: "bg-[#E5A33A]",
      bar: "bg-[#E5A33A]",
      icon: <AlertTriangle size={17} />,
    },
    critical: {
      label: "Critical",
      style: "border-[#E05D5D]/30 bg-[#E05D5D]/10 text-[#E05D5D]",
      dot: "bg-[#E05D5D]",
      bar: "bg-[#E05D5D]",
      icon: <ShieldAlert size={17} />,
    },
  };

  const statusConfig = {
    open: {
      label: "Open",
      style: "border-[#E05D5D]/30 bg-[#E05D5D]/10 text-[#E05D5D]",
      dot: "bg-[#E05D5D]",
    },
    acknowledged: {
      label: "Acknowledged",
      style: "border-[#E5A33A]/30 bg-[#E5A33A]/10 text-[#E5A33A]",
      dot: "bg-[#E5A33A]",
    },
    resolved: {
      label: "Resolved",
      style: "border-[#36B6A5]/30 bg-[#36B6A5]/10 text-[#48C9B7]",
      dot: "bg-[#36B6A5]",
    },
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSeverity = (severity) =>
    severityConfig[String(severity || "").toLowerCase()] ||
    severityConfig.low;

  const getStatus = (status) =>
    statusConfig[String(status || "").toLowerCase()] ||
    statusConfig.open;

  const getTarget = (alert) => {
    if (alert.shipment_id) {
      return {
        label: `Shipment #${alert.shipment_id}`,
        type: "Shipment",
      };
    }

    if (alert.supplier_id) {
      return {
        label: `Supplier #${alert.supplier_id}`,
        type: "Supplier",
      };
    }

    return {
      label: "General",
      type: "General",
    };
  };

  const severityCounts = useMemo(
    () => ({
      low: alerts.filter((a) => a.severity === "low").length,
      medium: alerts.filter((a) => a.severity === "medium").length,
      high: alerts.filter((a) => a.severity === "high").length,
      critical: alerts.filter((a) => a.severity === "critical").length,
    }),
    [alerts]
  );

  const filteredAlerts = useMemo(() => {
    return alerts
      .filter((alert) => {
        const query = search.toLowerCase();
        const target = getTarget(alert).label;

        const matchesSearch = [
          alert.title,
          alert.message,
          alert.alert_type,
          target,
          String(alert.id),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

        const matchesSeverity =
          severityFilter === "all" ||
          alert.severity === severityFilter;

        const matchesStatus =
          statusFilter === "all" ||
          alert.status === statusFilter;

        return (
          matchesSearch &&
          matchesSeverity &&
          matchesStatus
        );
      })
      .sort((a, b) => {
        const priority = {
          critical: 4,
          high: 3,
          medium: 2,
          low: 1,
        };

        const difference =
          (priority[b.severity] || 0) -
          (priority[a.severity] || 0);

        if (difference !== 0) return difference;

        return new Date(b.created_at) - new Date(a.created_at);
      });
  }, [alerts, search, severityFilter, statusFilter]);

  const totalAlerts = summary?.total_alerts ?? alerts.length;

  const activeAlerts =
    summary?.active_alerts ??
    alerts.filter((a) => a.status !== "resolved").length;

  const criticalOpenAlerts =
    summary?.critical_open_alerts ??
    alerts.filter(
      (a) => a.severity === "critical" && a.status === "open"
    ).length;

  const resolvedAlerts =
    summary?.status_breakdown?.resolved ??
    alerts.filter((a) => a.status === "resolved").length;

  const hasFilters =
    search !== "" ||
    severityFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setSeverityFilter("all");
    setStatusFilter("all");
  };

  const statusBreakdown = {
    open:
      summary?.status_breakdown?.open ??
      alerts.filter((a) => a.status === "open").length,
    acknowledged:
      summary?.status_breakdown?.acknowledged ??
      alerts.filter((a) => a.status === "acknowledged").length,
    resolved: resolvedAlerts,
  };

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-sm text-[#9CA3AF]">
        <LoaderCircle
          size={22}
          className="animate-spin text-[#36B6A5]"
        />
        Loading alert management centre...
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#E5E7EB]">

      {/* Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#36B6A5]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#36B6A5]">
              Operational Monitoring
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#E5E7EB]">
            Alert Management Centre
          </h1>

          <p className="mt-1 text-sm text-[#9CA3AF]">
            Monitor threats, prioritise incidents and manage supply chain alerts.
          </p>
        </div>

        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#303940] bg-[#191E23] px-4 py-2.5 text-xs font-semibold text-[#E5E7EB] transition hover:border-[#36B6A5]/50 hover:text-[#48C9B7] disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh Alerts
        </button>
      </section>

      {/* Error notification */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-[#E05D5D]/30 bg-[#E05D5D]/10 p-4 text-xs text-[#E05D5D]">
          <CircleAlert size={17} />
          {error}
        </div>
      )}

      {/* Alert system status */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#303940] bg-[#191E23] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#36B6A5]/10 p-2.5 text-[#36B6A5]">
            <Activity size={19} />
          </div>

          <div>
            <p className="text-xs font-bold text-[#E5E7EB]">
              Alert Monitoring System
            </p>
            <p className="mt-1 text-[10px] text-[#9CA3AF]">
              Incident records and status information retrieved from the backend.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-[#36B6A5]/30 bg-[#36B6A5]/10 px-3 py-1.5 text-[10px] font-bold text-[#48C9B7]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#36B6A5]" />
          SYSTEM OPERATIONAL
        </span>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Alerts"
          value={totalAlerts}
          description="All registered incidents"
          icon={<Bell size={19} />}
          color="teal"
        />

        <SummaryCard
          title="Active Alerts"
          value={activeAlerts}
          description="Open and acknowledged alerts"
          icon={<Clock size={19} />}
          color="amber"
        />

        <SummaryCard
          title="Critical Open Alerts"
          value={criticalOpenAlerts}
          description="Require immediate attention"
          icon={<ShieldAlert size={19} />}
          color="red"
        />

        <SummaryCard
          title="Resolved Alerts"
          value={resolvedAlerts}
          description="Successfully closed incidents"
          icon={<CheckCircle2 size={19} />}
          color="green"
        />
      </section>

      {/* Severity Distribution */}
      <section className="rounded-xl border border-[#303940] bg-[#191E23] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#E5E7EB]">
              Severity Distribution
            </h2>

            <p className="mt-1 text-xs text-[#9CA3AF]">
              Breakdown of incidents by operational severity.
            </p>
          </div>

          <span className="rounded-md border border-[#303940] bg-[#20272D] px-3 py-1.5 text-[10px] font-bold text-[#9CA3AF]">
            {totalAlerts} TOTAL RECORDS
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(severityConfig).map(([key, config]) => {
            const count = severityCounts[key];
            const percentage =
              alerts.length > 0
                ? (count / alerts.length) * 100
                : 0;

            return (
              <div key={key}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-[#E5E7EB]">
                    <span className={`h-2 w-2 rounded-full ${config.dot}`} />
                    {config.label}
                  </span>

                  <span className="text-xs font-bold text-[#E5E7EB]">
                    {count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#303940]">
                  <div
                    className={`h-full rounded-full transition-all ${config.bar}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <p className="mt-2 text-[10px] text-[#687580]">
                  {percentage.toFixed(0)}% of all alerts
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Status Overview */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatusCard
          label="Open"
          value={statusBreakdown.open}
          description="Awaiting action"
          color="red"
          icon={<CircleAlert size={18} />}
        />

        <StatusCard
          label="Acknowledged"
          value={statusBreakdown.acknowledged}
          description="Under investigation"
          color="amber"
          icon={<Clock size={18} />}
        />

        <StatusCard
          label="Resolved"
          value={statusBreakdown.resolved}
          description="Closed incidents"
          color="green"
          icon={<CheckCircle2 size={18} />}
        />
      </section>

      {/* Alert Registry */}
      <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303940] p-5">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert size={18} className="text-[#36B6A5]" />

              <h2 className="text-sm font-bold text-[#E5E7EB]">
                Alert Registry
              </h2>
            </div>

            <p className="mt-1 text-xs text-[#9CA3AF]">
              Search, filter and manage all registered incidents.
            </p>
          </div>

          <span className="rounded-md border border-[#303940] bg-[#20272D] px-3 py-1.5 text-[10px] font-bold text-[#9CA3AF]">
            {filteredAlerts.length} RECORDS
          </span>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 border-b border-[#303940] p-5 lg:grid-cols-3">
          <div className="relative lg:col-span-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search alerts, messages or targets..."
              className="w-full rounded-lg border border-[#303940] bg-[#20272D] py-2.5 pl-10 pr-3 text-xs text-[#E5E7EB] outline-none transition placeholder:text-[#687580] focus:border-[#36B6A5]"
            />
          </div>

          <div className="relative">
            <Filter
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
            />

            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
              className="w-full appearance-none rounded-lg border border-[#303940] bg-[#20272D] py-2.5 pl-9 pr-3 text-xs text-[#E5E7EB] outline-none focus:border-[#36B6A5]"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-[#303940] bg-[#20272D] px-3 py-2.5 text-xs text-[#E5E7EB] outline-none focus:border-[#36B6A5]"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="rounded-lg border border-[#303940] px-3 text-xs font-semibold text-[#9CA3AF] transition hover:bg-[#20272D] hover:text-[#E5E7EB]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Alerts */}
        {filteredAlerts.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#303940] bg-[#20272D] text-[#687580]">
              <Bell size={22} />
            </div>

            <p className="mt-4 text-sm font-semibold text-[#E5E7EB]">
              {alerts.length === 0
                ? "No alerts registered"
                : "No matching alerts"}
            </p>

            <p className="mt-1 text-xs text-[#687580]">
              {alerts.length === 0
                ? "New supply chain incidents will appear here."
                : "Try changing your search or filter criteria."}
            </p>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 text-xs font-semibold text-[#36B6A5] hover:text-[#48C9B7]"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#303940]">
            {filteredAlerts.map((alert) => {
              const severity = getSeverity(alert.severity);
              const status = getStatus(alert.status);
              const target = getTarget(alert);
              const isUpdating = updatingId === alert.id;

              return (
                <div
                  key={alert.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-[#20272D]/60 xl:flex-row xl:items-center"
                >
                  {/* Alert Details */}
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${severity.style}`}>
                      {severity.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xs font-bold text-[#E5E7EB]">
                          {alert.title || "Untitled Alert"}
                        </h3>

                        <span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold ${severity.style}`}>
                          {severity.label}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#9CA3AF]">
                        {alert.message || "No additional description available."}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-[#687580]">
                        <span>#{alert.id}</span>

                        <span>{alert.alert_type || "General Alert"}</span>

                        <span className="flex items-center gap-1">
                          {target.type === "Shipment" ? (
                            <Truck size={11} />
                          ) : (
                            <Users size={11} />
                          )}
                          {target.label}
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays size={11} />
                          {formatDate(alert.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-3 xl:w-40">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold ${status.style}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    <button
                      onClick={() => setSelectedAlert(alert)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#303940] bg-[#20272D] px-3 py-2 text-[10px] font-semibold text-[#9CA3AF] transition hover:border-[#36B6A5]/50 hover:text-[#48C9B7]"
                    >
                      Details
                      <ChevronRight size={13} />
                    </button>

                    <select
                      aria-label={`Update status for alert ${alert.id}`}
                      value={alert.status}
                      disabled={isUpdating}
                      onChange={(event) =>
                        updateStatus(alert.id, event.target.value)
                      }
                      className="rounded-lg border border-[#303940] bg-[#20272D] px-3 py-2 text-[10px] font-semibold text-[#E5E7EB] outline-none focus:border-[#36B6A5] disabled:opacity-50"
                    >
                      <option value="open">Open</option>
                      <option value="acknowledged">Acknowledged</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    {isUpdating && (
                      <LoaderCircle
                        size={15}
                        className="animate-spin text-[#36B6A5]"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303940] px-5 py-3">
          <p className="text-[10px] text-[#687580]">
            Showing {filteredAlerts.length} of {alerts.length} alerts
          </p>

          <span className="flex items-center gap-1.5 text-[10px] text-[#687580]">
            <Activity size={12} className="text-[#36B6A5]" />
            Live backend records
          </span>
        </div>
      </section>

      {/* Alert Detail Panel */}
      {selectedAlert && (
        <section className="overflow-hidden rounded-xl border border-[#36B6A5]/30 bg-[#191E23]">
          <div className="flex items-start justify-between gap-4 border-b border-[#303940] p-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#36B6A5]">
                Incident Details
              </p>

              <h2 className="mt-2 text-lg font-bold text-[#E5E7EB]">
                {selectedAlert.title || "Untitled Alert"}
              </h2>

              <p className="mt-1 text-xs text-[#687580]">
                Alert reference #{selectedAlert.id}
              </p>
            </div>

            <button
              onClick={() => setSelectedAlert(null)}
              aria-label="Close alert details"
              className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#20272D] hover:text-[#E5E7EB]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailCard
              label="Severity"
              value={getSeverity(selectedAlert.severity).label}
            />

            <DetailCard
              label="Status"
              value={getStatus(selectedAlert.status).label}
            />

            <DetailCard
              label="Alert Type"
              value={selectedAlert.alert_type || "General"}
            />

            <DetailCard
              label="Target"
              value={getTarget(selectedAlert).label}
            />
          </div>

          <div className="mx-5 mb-5 rounded-lg border border-[#303940] bg-[#20272D] p-4">
            <p className="text-xs font-bold text-[#E5E7EB]">
              Incident Description
            </p>

            <p className="mt-2 text-xs leading-6 text-[#9CA3AF]">
              {selectedAlert.message || "No additional description available."}
            </p>

            <p className="mt-4 text-[10px] text-[#687580]">
              Created: {formatDate(selectedAlert.created_at)}
            </p>
          </div>

          {selectedAlert.status !== "resolved" && (
            <div className="flex flex-wrap gap-2 px-5 pb-5">
              {selectedAlert.status === "open" && (
                <button
                  onClick={() =>
                    updateStatus(selectedAlert.id, "acknowledged")
                  }
                  disabled={updatingId === selectedAlert.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5A33A]/30 bg-[#E5A33A]/10 px-4 py-2.5 text-xs font-semibold text-[#E5A33A] transition hover:bg-[#E5A33A]/20 disabled:opacity-50"
                >
                  <Check size={14} />
                  Acknowledge Alert
                </button>
              )}

              <button
                onClick={() =>
                  updateStatus(selectedAlert.id, "resolved")
                }
                disabled={updatingId === selectedAlert.id}
                className="inline-flex items-center gap-2 rounded-lg bg-[#36B6A5] px-4 py-2.5 text-xs font-semibold text-[#090B0D] transition hover:bg-[#48C9B7] disabled:opacity-50"
              >
                <CheckCircle2 size={14} />
                Resolve Alert
              </button>
            </div>
          )}

          {selectedAlert.status === "resolved" && (
            <div className="mx-5 mb-5 flex items-center gap-2 rounded-lg border border-[#36B6A5]/30 bg-[#36B6A5]/10 p-3 text-xs font-semibold text-[#48C9B7]">
              <CheckCircle2 size={16} />
              This incident has been resolved.
            </div>
          )}
        </section>
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303940] pt-4">
        <p className="flex items-center gap-2 text-[10px] text-[#687580]">
          <CheckCircle2 size={13} className="text-[#36B6A5]" />
          Alert records retrieved from the live backend
        </p>

        <p className="text-[10px] font-medium tracking-wider text-[#687580]">
          FORGEIQ · ALERT MANAGEMENT
        </p>
      </div>
    </div>
  );
}

// KPI Card
function SummaryCard({ title, value, description, icon, color }) {
  const styles = {
    teal: "bg-[#36B6A5]/10 text-[#36B6A5]",
    amber: "bg-[#E5A33A]/10 text-[#E5A33A]",
    red: "bg-[#E05D5D]/10 text-[#E05D5D]",
    green: "bg-[#36B6A5]/10 text-[#36B6A5]",
  };

  return (
    <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 transition hover:border-[#46535C]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#9CA3AF]">
          {title}
        </p>

        <div className={`rounded-lg p-2.5 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-[#E5E7EB]">
        {value}
      </p>

      <p className="mt-2 text-[10px] text-[#687580]">
        {description}
      </p>
    </div>
  );
}

// Status Overview Card
function StatusCard({ label, value, description, color, icon }) {
  const styles = {
    red: "border-[#E05D5D]/30 bg-[#E05D5D]/[0.06] text-[#E05D5D]",
    amber: "border-[#E5A33A]/30 bg-[#E5A33A]/[0.06] text-[#E5A33A]",
    green: "border-[#36B6A5]/30 bg-[#36B6A5]/[0.06] text-[#36B6A5]",
  };

  return (
    <div className={`rounded-xl border p-4 ${styles[color]}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold">{label}</p>
        {icon}
      </div>

      <p className="mt-3 text-2xl font-bold text-[#E5E7EB]">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-[#9CA3AF]">
        {description}
      </p>
    </div>
  );
}

// Detail Card
function DetailCard({ label, value }) {
  return (
    <div className="rounded-lg border border-[#303940] bg-[#20272D] p-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#687580]">
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-bold text-[#E5E7EB]">
        {value || "—"}
      </p>
    </div>
  );
}

export default Alerts;
