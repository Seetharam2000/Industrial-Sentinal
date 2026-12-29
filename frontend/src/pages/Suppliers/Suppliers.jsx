
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Users,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  AlertTriangle,
  Search,
  MapPin,
  Building2,
  Clock,
  Activity,
  ChevronRight,
  LoaderCircle,
  Mail,
  Globe,
  CircleAlert,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import api from "../../services/api";

const RISK_COLORS = ["#36B6A5", "#E5A33A", "#E05D5D"];

function getRecords(data, keys = []) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
}

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [riskData, setRiskData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      setError("");

      const [supplierResponse, riskResponse] = await Promise.all([
        api.get("/suppliers/"),
        api.get("/risk-intelligence/suppliers"),
      ]);

      setSuppliers(
        getRecords(supplierResponse.data, [
          "data",
          "items",
          "suppliers",
        ])
      );

      setRiskData(
        getRecords(riskResponse.data, [
          "data",
          "suppliers",
          "items",
        ])
      );
    } catch (err) {
      console.error("Failed to fetch suppliers:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load supplier information. Check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const getRisk = (supplierId) =>
    riskData.find(
      (item) => Number(item.id) === Number(supplierId)
    );

  const getRiskCategory = (supplierId) => {
    const risk = getRisk(supplierId);
    return risk?.risk_category?.toLowerCase() || "unavailable";
  };

  const getRiskStyle = (category) => {
    switch (category?.toLowerCase()) {
      case "low":
        return "border-[#36B6A5]/30 bg-[#36B6A5]/10 text-[#48C9B7]";
      case "medium":
        return "border-[#E5A33A]/30 bg-[#E5A33A]/10 text-[#E5A33A]";
      case "high":
      case "critical":
        return "border-[#E05D5D]/30 bg-[#E05D5D]/10 text-[#E05D5D]";
      default:
        return "border-[#46535C] bg-[#20272D] text-[#9CA3AF]";
    }
  };

  const getRiskColor = (category) => {
    switch (category?.toLowerCase()) {
      case "low":
        return "text-[#36B6A5]";
      case "medium":
        return "text-[#E5A33A]";
      case "high":
      case "critical":
        return "text-[#E05D5D]";
      default:
        return "text-[#9CA3AF]";
    }
  };

  const activeSuppliers = suppliers.filter(
    (supplier) => supplier.is_active
  ).length;

  const inactiveSuppliers = suppliers.length - activeSuppliers;

  const riskCounts = {
    low: riskData.filter(
      (item) => item.risk_category?.toLowerCase() === "low"
    ).length,

    medium: riskData.filter(
      (item) => item.risk_category?.toLowerCase() === "medium"
    ).length,

    high: riskData.filter(
      (item) =>
        ["high", "critical"].includes(
          item.risk_category?.toLowerCase()
        )
    ).length,
  };

  const historicalCount = riskData.filter(
    (item) => item.historical_data_available
  ).length;

  const provisionalCount = riskData.filter(
    (item) => !item.historical_data_available
  ).length;

  const riskDistribution = [
    { name: "Low Risk", value: riskCounts.low },
    { name: "Medium Risk", value: riskCounts.medium },
    { name: "High / Critical", value: riskCounts.high },
  ];

  const filteredSuppliers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return suppliers.filter((supplier) => {
      const risk = riskData.find(
        (item) => Number(item.id) === Number(supplier.id)
      );

      const category =
        risk?.risk_category?.toLowerCase() || "unavailable";

      const matchesRisk =
        riskFilter === "all" ||
        (riskFilter === "high" &&
          ["high", "critical"].includes(category)) ||
        category === riskFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && supplier.is_active) ||
        (statusFilter === "inactive" && !supplier.is_active);

      const searchableText = [
        supplier.supplier_code,
        supplier.name,
        supplier.city,
        supplier.country,
        supplier.contact_email,
        risk?.risk_category,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesRisk &&
        matchesStatus &&
        searchableText.includes(query)
      );
    });
  }, [suppliers, riskData, search, riskFilter, statusFilter]);

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return "N/A";
    return `${(Number(value) * 100).toFixed(1)}%`;
  };

  const formatScore = (score) => {
    if (score === null || score === undefined) return "—";
    return `${Number(score).toFixed(1)}/100`;
  };

  const selectedRisk = selectedSupplier
    ? getRisk(selectedSupplier.id)
    : null;

  const stats = [
    {
      title: "Total Suppliers",
      value: suppliers.length,
      description: "Registered supplier records",
      icon: Users,
      accent: "text-[#36B6A5]",
      iconBg: "bg-[#36B6A5]/10",
    },
    {
      title: "Active Suppliers",
      value: activeSuppliers,
      description: "Currently operational",
      icon: CheckCircle2,
      accent: "text-[#36B6A5]",
      iconBg: "bg-[#36B6A5]/10",
    },
    {
      title: "Inactive Suppliers",
      value: inactiveSuppliers,
      description: "Not currently operational",
      icon: XCircle,
      accent: "text-[#E05D5D]",
      iconBg: "bg-[#E05D5D]/10",
    },
    {
      title: "High Risk Suppliers",
      value: riskCounts.high,
      description: "Require closer monitoring",
      icon: AlertTriangle,
      accent: "text-[#E5A33A]",
      iconBg: "bg-[#E5A33A]/10",
    },
  ];

  return (
    <div className="space-y-6 text-[#E5E7EB]">

      {/* Page Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#36B6A5]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#36B6A5]">
              Supplier Intelligence
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#E5E7EB]">
            Supplier Management
          </h1>

          <p className="mt-1 text-sm text-[#9CA3AF]">
            Monitor supplier reliability, operational status and risk exposure.
          </p>
        </div>

        <button
          onClick={fetchSuppliers}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#303940] bg-[#191E23] px-4 py-2.5 text-xs font-semibold text-[#E5E7EB] transition hover:border-[#36B6A5]/50 hover:text-[#48C9B7] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Data
        </button>
      </section>

      {/* Error State */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E05D5D]/30 bg-[#E05D5D]/10 p-4">
          <div className="flex items-center gap-2 text-sm text-[#E05D5D]">
            <CircleAlert size={17} />
            {error}
          </div>

          <button
            onClick={fetchSuppliers}
            className="text-xs font-bold text-[#E05D5D] hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-[#303940] bg-[#191E23] p-8 text-sm text-[#9CA3AF]">
          <LoaderCircle
            size={20}
            className="animate-spin text-[#36B6A5]"
          />
          Loading supplier intelligence...
        </div>
      )}

      {!loading && (
        <>
          {/* KPI Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-[#303940] bg-[#191E23] p-5 transition hover:border-[#46535C]"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#9CA3AF]">
                      {stat.title}
                    </p>

                    <div className={`rounded-lg p-2.5 ${stat.iconBg} ${stat.accent}`}>
                      <Icon size={19} />
                    </div>
                  </div>

                  <p className="mt-4 text-3xl font-bold tracking-tight text-[#E5E7EB]">
                    {stat.value}
                  </p>

                  <p className="mt-2 text-[10px] text-[#687580]">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Risk Intelligence Overview */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

            {/* Risk Distribution */}
            <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 xl:col-span-2">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#E5E7EB]">
                    Supplier Risk Distribution
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Backend-generated supplier risk categories
                  </p>
                </div>

                <div className="rounded-lg bg-[#36B6A5]/10 p-2.5 text-[#36B6A5]">
                  <ShieldCheck size={19} />
                </div>
              </div>

              <div className="relative mt-4 h-[190px]">
                {riskData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={riskDistribution}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={57}
                          outerRadius={82}
                          paddingAngle={4}
                          stroke="none"
                        >
                          {riskDistribution.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={RISK_COLORS[index]}
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#20272D",
                            borderRadius: "10px",
                            border: "1px solid #46535C",
                            color: "#E5E7EB",
                            fontSize: "12px",
                          }}
                          itemStyle={{ color: "#E5E7EB" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-[#E5E7EB]">
                        {riskData.length}
                      </span>

                      <span className="text-[10px] tracking-wider text-[#687580]">
                        ASSESSED
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#687580]">
                    No risk assessments available
                  </div>
                )}
              </div>

              <div className="mt-3 space-y-3">
                {riskDistribution.map((risk, index) => (
                  <div
                    key={risk.name}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: RISK_COLORS[index],
                        }}
                      />

                      <span className="text-xs text-[#9CA3AF]">
                        {risk.name}
                      </span>
                    </div>

                    <span className="text-xs font-bold text-[#E5E7EB]">
                      {risk.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Supplier Reliability Overview */}
            <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 xl:col-span-3">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#E5E7EB]">
                    Supplier Intelligence Overview
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Availability of supplier performance history
                  </p>
                </div>

                <div className="rounded-lg bg-[#36B6A5]/10 p-2.5 text-[#36B6A5]">
                  <Activity size={19} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-[#36B6A5]/20 bg-[#36B6A5]/[0.06] p-5">
                  <div className="flex items-center gap-2 text-[#48C9B7]">
                    <CheckCircle2 size={18} />
                    <span className="text-xs font-semibold">
                      Historical Data Available
                    </span>
                  </div>

                  <p className="mt-4 text-3xl font-bold text-[#48C9B7]">
                    {historicalCount}
                  </p>

                  <p className="mt-2 text-[10px] text-[#9CA3AF]">
                    Suppliers with historical shipment records
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5A33A]/20 bg-[#E5A33A]/[0.06] p-5">
                  <div className="flex items-center gap-2 text-[#E5A33A]">
                    <AlertTriangle size={18} />
                    <span className="text-xs font-semibold">
                      Provisional Assessments
                    </span>
                  </div>

                  <p className="mt-4 text-3xl font-bold text-[#E5A33A]">
                    {provisionalCount}
                  </p>

                  <p className="mt-2 text-[10px] text-[#9CA3AF]">
                    Suppliers without historical performance data
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-[#303940] pt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#9CA3AF]">
                    Active Supplier Ratio
                  </span>

                  <span className="font-bold text-[#E5E7EB]">
                    {suppliers.length > 0
                      ? `${((activeSuppliers / suppliers.length) * 100).toFixed(0)}%`
                      : "0%"}
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#303940]">
                  <div
                    className="h-full rounded-full bg-[#36B6A5] transition-all"
                    style={{
                      width: `${
                        suppliers.length > 0
                          ? (activeSuppliers / suppliers.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-[10px] text-[#687580]">
                  {activeSuppliers} active out of {suppliers.length} registered suppliers
                </p>
              </div>
            </div>
          </section>

          {/* Selected Supplier Detail */}
          {selectedSupplier && (
            <section className="overflow-hidden rounded-xl border border-[#36B6A5]/30 bg-[#191E23]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303940] p-5">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#36B6A5]">
                    <Building2 size={13} />
                    Supplier Profile
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-[#E5E7EB]">
                    {selectedSupplier.name}
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {selectedSupplier.supplier_code}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedSupplier(null)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#303940] px-3 py-2 text-xs font-semibold text-[#9CA3AF] transition hover:border-[#46535C] hover:text-[#E5E7EB]"
                >
                  <X size={14} />
                  Close Details
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-2">
                {/* Basic Information */}
                <div>
                  <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Supplier Information
                  </h3>

                  <div className="space-y-4">
                    <ProfileItem
                      icon={<MapPin size={16} />}
                      label="Location"
                      value={
                        [
                          selectedSupplier.city,
                          selectedSupplier.country,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Not available"
                      }
                    />

                    <ProfileItem
                      icon={<Mail size={16} />}
                      label="Contact Email"
                      value={
                        selectedSupplier.contact_email ||
                        "Not available"
                      }
                    />

                    <ProfileItem
                      icon={<Globe size={16} />}
                      label="Supplier Code"
                      value={selectedSupplier.supplier_code}
                    />

                    <ProfileItem
                      icon={<Clock size={16} />}
                      label="Lead Time"
                      value={
                        selectedSupplier.lead_time_days != null
                          ? `${selectedSupplier.lead_time_days} days`
                          : "Not available"
                      }
                    />
                  </div>
                </div>

                {/* Risk Assessment */}
                <div>
                  <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Risk Assessment
                  </h3>

                  {selectedRisk ? (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-[#303940] bg-[#20272D] p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-[#9CA3AF]">
                            Supplier Risk Score
                          </span>

                          <span
                            className={`rounded-md border px-2.5 py-1 text-xs font-bold ${getRiskStyle(
                              selectedRisk.risk_category
                            )}`}
                          >
                            {selectedRisk.risk_category}
                          </span>
                        </div>

                        <p className={`mt-3 text-3xl font-bold ${getRiskColor(selectedRisk.risk_category)}`}>
                          {formatScore(selectedRisk.risk_score)}
                        </p>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#303940]">
                          <div
                            className={`h-full rounded-full ${
                              selectedRisk.risk_score >= 60
                                ? "bg-[#E05D5D]"
                                : selectedRisk.risk_score >= 30
                                  ? "bg-[#E5A33A]"
                                  : "bg-[#36B6A5]"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, Number(selectedRisk.risk_score) || 0)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <MetricItem
                          label="Total Shipments"
                          value={selectedRisk.total_shipments ?? 0}
                        />

                        <MetricItem
                          label="Delayed Shipments"
                          value={selectedRisk.delayed_shipments ?? 0}
                        />

                        <MetricItem
                          label="Delay Rate"
                          value={formatPercentage(selectedRisk.delay_rate)}
                        />

                        <MetricItem
                          label="Average Delay"
                          value={
                            selectedRisk.average_delay_days != null
                              ? `${Number(selectedRisk.average_delay_days).toFixed(1)} days`
                              : "N/A"
                          }
                        />
                      </div>

                      <div
                        className={`rounded-lg border p-3 text-xs ${
                          selectedRisk.historical_data_available
                            ? "border-[#36B6A5]/30 bg-[#36B6A5]/10 text-[#48C9B7]"
                            : "border-[#E5A33A]/30 bg-[#E5A33A]/10 text-[#E5A33A]"
                        }`}
                      >
                        {selectedRisk.historical_data_available
                          ? "Historical shipment performance data is available for this supplier."
                          : "Provisional assessment: this supplier does not yet have historical shipment performance data. Treat its score as an initial estimate."}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-[#303940] bg-[#20272D] p-5 text-sm text-[#9CA3AF]">
                      Risk assessment is not available for this supplier.
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Supplier Registry */}
          <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
            <div className="border-b border-[#303940] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#E5E7EB]">
                    Supplier Registry
                  </h2>

                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Registered suppliers and their current risk assessments
                  </p>
                </div>

                <span className="rounded-md border border-[#303940] bg-[#20272D] px-3 py-1.5 text-[10px] font-bold text-[#9CA3AF]">
                  {filteredSuppliers.length} RECORDS
                </span>
              </div>

              {/* Search and Filters */}
              <div className="mt-5 flex flex-col gap-3 xl:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search supplier, code, location or email..."
                    className="w-full rounded-lg border border-[#303940] bg-[#20272D] py-2.5 pl-10 pr-4 text-xs text-[#E5E7EB] outline-none transition placeholder:text-[#687580] focus:border-[#36B6A5]"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={riskFilter}
                    onChange={(event) =>
                      setRiskFilter(event.target.value)
                    }
                    className="rounded-lg border border-[#303940] bg-[#20272D] px-3 py-2.5 text-xs text-[#E5E7EB] outline-none focus:border-[#36B6A5]"
                  >
                    <option value="all">All Risk Categories</option>
                    <option value="low">Low Risk</option>
                    <option value="medium">Medium Risk</option>
                    <option value="high">High / Critical Risk</option>
                    <option value="unavailable">Unavailable</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value)
                    }
                    className="rounded-lg border border-[#303940] bg-[#20272D] px-3 py-2.5 text-xs text-[#E5E7EB] outline-none focus:border-[#36B6A5]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Supplier Table */}
            {suppliers.length === 0 ? (
              <div className="p-12 text-center">
                <Users
                  size={32}
                  className="mx-auto text-[#46535C]"
                />

                <p className="mt-3 text-sm font-semibold text-[#E5E7EB]">
                  No suppliers registered
                </p>

                <p className="mt-1 text-xs text-[#687580]">
                  Supplier records will appear here when available.
                </p>
              </div>
            ) : filteredSuppliers.length === 0 ? (
              <div className="p-12 text-center">
                <Search
                  size={28}
                  className="mx-auto text-[#46535C]"
                />

                <p className="mt-3 text-sm font-semibold text-[#E5E7EB]">
                  No matching suppliers found
                </p>

                <p className="mt-1 text-xs text-[#687580]">
                  Change your search or filter criteria.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#20272D]">
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                      <th className="px-5 py-4">Supplier</th>
                      <th className="px-5 py-4">Location</th>
                      <th className="px-5 py-4">Lead Time</th>
                      <th className="px-5 py-4">Risk Score</th>
                      <th className="px-5 py-4">Risk Category</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#303940]">
                    {filteredSuppliers.map((supplier) => {
                      const risk = getRisk(supplier.id);

                      return (
                        <tr
                          key={supplier.id}
                          className="transition hover:bg-[#20272D]/70"
                        >
                          <td className="whitespace-nowrap px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#36B6A5]/20 bg-[#36B6A5]/10 text-[#36B6A5]">
                                <Building2 size={17} />
                              </div>

                              <div>
                                <p className="text-xs font-bold text-[#E5E7EB]">
                                  {supplier.name}
                                </p>

                                <p className="mt-1 text-[10px] text-[#687580]">
                                  {supplier.supplier_code}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                              <MapPin
                                size={13}
                                className="text-[#687580]"
                              />

                              {[
                                supplier.city,
                                supplier.country,
                              ]
                                .filter(Boolean)
                                .join(", ") || "—"}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-xs text-[#9CA3AF]">
                            <div className="flex items-center gap-2">
                              <Clock
                                size={13}
                                className="text-[#687580]"
                              />

                              {supplier.lead_time_days ?? "—"} days
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4">
                            <span className="text-xs font-bold text-[#E5E7EB]">
                              {risk
                                ? formatScore(risk.risk_score)
                                : "—"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            {risk ? (
                              <span
                                className={`inline-flex rounded-md border px-2.5 py-1 text-[10px] font-bold ${getRiskStyle(
                                  risk.risk_category
                                )}`}
                              >
                                {risk.risk_category}
                              </span>
                            ) : (
                              <span className="text-xs text-[#687580]">
                                Unavailable
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-bold ${
                                supplier.is_active
                                  ? "border-[#36B6A5]/20 bg-[#36B6A5]/10 text-[#48C9B7]"
                                  : "border-[#E05D5D]/20 bg-[#E05D5D]/10 text-[#E05D5D]"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  supplier.is_active
                                    ? "bg-[#36B6A5]"
                                    : "bg-[#E05D5D]"
                                }`}
                              />

                              {supplier.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <button
                              onClick={() => setSelectedSupplier(supplier)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#303940] px-3 py-2 text-[10px] font-bold text-[#9CA3AF] transition hover:border-[#36B6A5]/50 hover:bg-[#36B6A5]/10 hover:text-[#48C9B7]"
                            >
                              Details
                              <ChevronRight size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303940] px-5 py-3">
              <p className="text-[10px] text-[#687580]">
                Displaying {filteredSuppliers.length} of {suppliers.length} suppliers
              </p>

              <p className="flex items-center gap-1.5 text-[10px] text-[#687580]">
                <Activity size={12} className="text-[#36B6A5]" />
                Live backend records
              </p>
            </div>
          </section>

          {/* Risk Intelligence Details */}
          {riskData.length > 0 && (
            <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
              <div className="border-b border-[#303940] p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-[#E5E7EB]">
                  <ShieldCheck size={18} className="text-[#36B6A5]" />
                  Supplier Risk Intelligence
                </h2>

                <p className="mt-1 text-xs text-[#9CA3AF]">
                  Detailed performance indicators calculated by the risk engine.
                </p>
              </div>

              <div className="divide-y divide-[#303940]">
                {riskData.map((risk) => (
                  <div
                    key={risk.id}
                    className="p-5 transition hover:bg-[#20272D]/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#E5E7EB]">
                          {risk.name || `Supplier #${risk.id}`}
                          {risk.supplier_code
                            ? ` (${risk.supplier_code})`
                            : ""}
                        </p>

                        <p className="mt-1 text-[10px] text-[#687580]">
                          {risk.historical_data_available
                            ? "Historical performance data available"
                            : "Provisional assessment — no historical data available"}
                        </p>
                      </div>

                      <div className="text-right">
                        <p
                          className={`text-xl font-bold ${getRiskColor(
                            risk.risk_category
                          )}`}
                        >
                          {formatScore(risk.risk_score)}
                        </p>

                        <span
                          className={`inline-flex rounded-md border px-2 py-1 text-[10px] font-bold ${getRiskStyle(
                            risk.risk_category
                          )}`}
                        >
                          {risk.risk_category || "Unavailable"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      <MetricItem
                        label="Total Shipments"
                        value={risk.total_shipments ?? 0}
                      />

                      <MetricItem
                        label="Delayed Shipments"
                        value={risk.delayed_shipments ?? 0}
                      />

                      <MetricItem
                        label="Delay Rate"
                        value={formatPercentage(risk.delay_rate)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

/* Reusable Components */

function MetricItem({ label, value }) {
  return (
    <div className="rounded-lg border border-[#303940] bg-[#20272D] p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#687580]">
        {label}
      </p>

      <p className="mt-2 text-lg font-bold text-[#E5E7EB]">
        {value}
      </p>
    </div>
  );
}

function ProfileItem({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-lg border border-[#303940] bg-[#20272D] p-2 text-[#36B6A5]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#687580]">
          {label}
        </p>

        <p className="mt-1 break-words text-xs font-medium text-[#E5E7EB]">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );
}

export default Suppliers;
