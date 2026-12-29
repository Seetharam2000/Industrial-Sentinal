
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Truck,
  Users,
  Activity,
  Clock,
  CircleAlert,
  CheckCircle2,
  Package,
  Search,
  ChevronRight,
  Info,
  LoaderCircle,
  CalendarDays,
  MapPin,
  X,
} from "lucide-react";
import api from "../../services/api";

function RiskIntelligence() {
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [supplierSearch, setSupplierSearch] = useState("");
  const [shipmentSearch, setShipmentSearch] = useState("");
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const fetchRiskData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/risk-intelligence/overview");

      const payload = response.data?.data ?? response.data;
      setRiskData(payload);
    } catch (err) {
      console.error("Failed to fetch risk intelligence:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load risk intelligence data. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskData();
  }, []);

  const summary = riskData?.summary;
  const suppliers = riskData?.suppliers || [];
  const shipments = riskData?.shipments || [];

  const getRiskCategory = (category) => {
    const value = String(category || "").toLowerCase();

    if (value === "critical") return "Critical";
    if (value === "high") return "High";
    if (value === "medium") return "Medium";
    if (value === "low") return "Low";

    return "Unknown";
  };

  const getRiskStyle = (category) => {
    const styles = {
      Low: "border-[#36B6A5]/30 bg-[#36B6A5]/10 text-[#48C9B7]",
      Medium: "border-[#E5A33A]/30 bg-[#E5A33A]/10 text-[#E5A33A]",
      High: "border-[#E05D5D]/30 bg-[#E05D5D]/10 text-[#E05D5D]",
      Critical: "border-[#E05D5D]/50 bg-[#E05D5D]/15 text-[#F08080]",
      Unknown: "border-[#46535C] bg-[#20272D] text-[#9CA3AF]",
    };

    return styles[getRiskCategory(category)];
  };

  const getDelayStyle = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "delayed") {
      return "border-[#E05D5D]/30 bg-[#E05D5D]/10 text-[#E05D5D]";
    }

    if (value === "ontrack" || value === "on track") {
      return "border-[#36B6A5]/30 bg-[#36B6A5]/10 text-[#48C9B7]";
    }

    return "border-[#46535C] bg-[#20272D] text-[#9CA3AF]";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatPercentage = (value) => {
    if (value == null) return "N/A";
    return `${(Number(value) * 100).toFixed(1)}%`;
  };

  const riskScore = (value) =>
    Math.min(100, Math.max(0, Number(value) || 0));

  const supplierCounts = useMemo(
    () => ({
      low: suppliers.filter(
        (s) => getRiskCategory(s.risk_category) === "Low"
      ).length,
      medium: suppliers.filter(
        (s) => getRiskCategory(s.risk_category) === "Medium"
      ).length,
      high: suppliers.filter(
        (s) =>
          ["High", "Critical"].includes(
            getRiskCategory(s.risk_category)
          )
      ).length,
    }),
    [suppliers]
  );

  const historicalCount = suppliers.filter(
    (supplier) => supplier.historical_data_available
  ).length;

  const provisionalCount = suppliers.length - historicalCount;

  const filteredSuppliers = suppliers.filter((supplier) => {
    const query = supplierSearch.toLowerCase();

    return [
      supplier.name,
      supplier.supplier_code,
      supplier.country,
      supplier.city,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  const filteredShipments = shipments.filter((shipment) => {
    const query = shipmentSearch.toLowerCase();

    return [
      shipment.shipment_number,
      shipment.origin,
      shipment.destination,
      shipment.delay_status,
      shipment.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  const totalSuppliers = Number(summary?.total_suppliers) || 0;
  const totalShipments = Number(summary?.total_shipments) || 0;
  const delayedShipments = Number(summary?.delayed_shipments) || 0;

  const delayedPercentage =
    totalShipments > 0
      ? (delayedShipments / totalShipments) * 100
      : 0;

  const selectedSupplierDetails = selectedSupplier
    ? suppliers.find((supplier) => supplier.id === selectedSupplier.id)
    : null;

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-sm text-[#9CA3AF]">
        <LoaderCircle
          size={22}
          className="animate-spin text-[#36B6A5]"
        />
        Loading risk intelligence...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-[#E05D5D]/30 bg-[#191E23] p-10 text-center">
        <CircleAlert
          size={30}
          className="mx-auto text-[#E05D5D]"
        />

        <p className="mt-3 text-sm font-semibold text-[#E5E7EB]">
          Risk intelligence unavailable
        </p>

        <p className="mt-2 text-xs text-[#9CA3AF]">{error}</p>

        <button
          onClick={fetchRiskData}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#36B6A5] px-4 py-2.5 text-xs font-semibold text-[#090B0D] transition hover:bg-[#48C9B7]"
        >
          <RefreshCw size={14} />
          Try Again
        </button>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="rounded-xl border border-[#303940] bg-[#191E23] p-10 text-center text-sm text-[#9CA3AF]">
        Risk summary is unavailable.
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#E5E7EB]">

      {/* Page Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#36B6A5]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#36B6A5]">
              Intelligence Operations
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#E5E7EB]">
            Risk Intelligence Centre
          </h1>

          <p className="mt-1 text-sm text-[#9CA3AF]">
            Evaluate supplier reliability, identify shipment delays and monitor operational exposure.
          </p>
        </div>

        <button
          onClick={fetchRiskData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#303940] bg-[#191E23] px-4 py-2.5 text-xs font-semibold text-[#E5E7EB] transition hover:border-[#36B6A5]/50 hover:text-[#48C9B7] disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh Intelligence
        </button>
      </section>

      {/* Operational Status */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#36B6A5]/20 bg-[#191E23] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#36B6A5]/10 p-2.5 text-[#36B6A5]">
            <ShieldCheck size={19} />
          </div>

          <div>
            <p className="text-xs font-bold text-[#E5E7EB]">
              Risk Assessment Engine
            </p>
            <p className="mt-1 text-[10px] text-[#9CA3AF]">
              Supplier and shipment assessments retrieved from the backend.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-[#36B6A5]/30 bg-[#36B6A5]/10 px-3 py-1.5 text-[10px] font-bold text-[#48C9B7]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#36B6A5]" />
          DATA AVAILABLE
        </span>
      </section>

      {/* Main KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Suppliers"
          value={totalSuppliers}
          description="Registered supplier records"
          icon={<Users size={19} />}
          color="teal"
        />

        <SummaryCard
          title="High-Risk Suppliers"
          value={Number(summary.high_risk_suppliers) || 0}
          description="Require immediate monitoring"
          icon={<AlertTriangle size={19} />}
          color="red"
        />

        <SummaryCard
          title="Total Shipments"
          value={totalShipments}
          description="Shipments under assessment"
          icon={<Truck size={19} />}
          color="neutral"
        />

        <SummaryCard
          title="Delayed Shipments"
          value={delayedShipments}
          description="Currently marked as delayed"
          icon={<Clock size={19} />}
          color="amber"
        />
      </section>

      {/* Risk Overview */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

        {/* Supplier Risk Distribution */}
        <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 xl:col-span-3">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#E5E7EB]">
                Supplier Risk Distribution
              </h2>

              <p className="mt-1 text-xs text-[#9CA3AF]">
                Classification generated by the supplier risk engine
              </p>
            </div>

            <div className="rounded-lg bg-[#36B6A5]/10 p-2.5 text-[#36B6A5]">
              <ShieldCheck size={19} />
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <RiskDistributionRow
              label="Low Risk"
              count={supplierCounts.low}
              total={totalSuppliers}
              color="bg-[#36B6A5]"
              dot="bg-[#36B6A5]"
            />

            <RiskDistributionRow
              label="Medium Risk"
              count={supplierCounts.medium}
              total={totalSuppliers}
              color="bg-[#E5A33A]"
              dot="bg-[#E5A33A]"
            />

            <RiskDistributionRow
              label="High / Critical"
              count={supplierCounts.high}
              total={totalSuppliers}
              color="bg-[#E05D5D]"
              dot="bg-[#E05D5D]"
            />
          </div>

          <div className="mt-7 border-t border-[#303940] pt-4">
            <p className="text-[10px] text-[#687580]">
              {totalSuppliers} supplier records assessed by the backend.
            </p>
          </div>
        </div>

        {/* Shipment Exposure */}
        <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 xl:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#E5E7EB]">
                Shipment Exposure
              </h2>

              <p className="mt-1 text-xs text-[#9CA3AF]">
                Current delayed shipment proportion
              </p>
            </div>

            <div className="rounded-lg bg-[#E5A33A]/10 p-2.5 text-[#E5A33A]">
              <Truck size={19} />
            </div>
          </div>

          <div className="mt-7 flex items-center justify-center">
            <div
              className="relative flex h-40 w-40 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#E05D5D ${delayedPercentage * 3.6}deg, #303940 0deg)`,
              }}
            >
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#191E23]">
                <p className="text-3xl font-bold text-[#E5E7EB]">
                  {delayedPercentage.toFixed(0)}%
                </p>

                <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-[#687580]">
                  Delayed
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-[#9CA3AF]">
                <span className="h-2 w-2 rounded-full bg-[#E05D5D]" />
                Delayed shipments
              </span>

              <span className="font-bold text-[#E5E7EB]">
                {delayedShipments}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-[#9CA3AF]">
                <span className="h-2 w-2 rounded-full bg-[#687580]" />
                Other shipments
              </span>

              <span className="font-bold text-[#E5E7EB]">
                {Math.max(0, totalShipments - delayedShipments)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Supplier Intelligence */}
      <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303940] p-5">
          <div>
            <div className="flex items-center gap-2">
              <Users size={17} className="text-[#36B6A5]" />

              <h2 className="text-sm font-bold text-[#E5E7EB]">
                Supplier Risk Assessment
              </h2>
            </div>

            <p className="mt-1 text-xs text-[#9CA3AF]">
              Supplier reliability, historical performance and calculated risk scores.
            </p>
          </div>

          <span className="rounded-md border border-[#303940] bg-[#20272D] px-3 py-1.5 text-[10px] font-bold text-[#9CA3AF]">
            {suppliers.length} SUPPLIERS
          </span>
        </div>

        <div className="border-b border-[#303940] p-5">
          <div className="relative max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
            />

            <input
              value={supplierSearch}
              onChange={(event) => setSupplierSearch(event.target.value)}
              placeholder="Search supplier or supplier code..."
              className="w-full rounded-lg border border-[#303940] bg-[#20272D] py-2.5 pl-10 pr-4 text-xs text-[#E5E7EB] outline-none transition placeholder:text-[#687580] focus:border-[#36B6A5]"
            />
          </div>
        </div>

        {filteredSuppliers.length === 0 ? (
          <EmptyState message="No matching supplier risk records." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#20272D]">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                  <th className="px-5 py-4">Supplier</th>
                  <th className="px-5 py-4">Lead Time</th>
                  <th className="px-5 py-4">Shipments</th>
                  <th className="px-5 py-4">Delay Rate</th>
                  <th className="px-5 py-4">Risk Score</th>
                  <th className="px-5 py-4">Risk Level</th>
                  <th className="px-5 py-4">Assessment</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#303940]">
                {filteredSuppliers.map((supplier) => {
                  const score = riskScore(supplier.risk_score);
                  const category = getRiskCategory(supplier.risk_category);

                  return (
                    <tr
                      key={supplier.id}
                      className="transition hover:bg-[#20272D]/60"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="text-xs font-bold text-[#E5E7EB]">
                          {supplier.name || "Unnamed Supplier"}
                        </p>

                        <p className="mt-1 text-[10px] text-[#687580]">
                          {supplier.supplier_code || `ID #${supplier.id}`}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#9CA3AF]">
                        {supplier.lead_time_days ?? "—"} days
                      </td>

                      <td className="px-5 py-4 text-xs font-semibold text-[#E5E7EB]">
                        {supplier.total_shipments ?? 0}
                      </td>

                      <td className="px-5 py-4 text-xs text-[#9CA3AF]">
                        {formatPercentage(supplier.delay_rate)}
                      </td>

                      <td className="min-w-36 px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#303940]">
                            <div
                              className={`h-full rounded-full ${
                                score >= 80
                                  ? "bg-[#E05D5D]"
                                  : score >= 60
                                    ? "bg-[#E05D5D]"
                                    : score >= 30
                                      ? "bg-[#E5A33A]"
                                      : "bg-[#36B6A5]"
                              }`}
                              style={{ width: `${score}%` }}
                            />
                          </div>

                          <span className="text-xs font-bold text-[#E5E7EB]">
                            {score.toFixed(1)}
                            <span className="font-normal text-[#687580]">/100</span>
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${getRiskStyle(category)}`}>
                          {category}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedSupplier(supplier)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#303940] px-3 py-2 text-[10px] font-bold text-[#9CA3AF] transition hover:border-[#36B6A5]/50 hover:text-[#48C9B7]"
                        >
                          Details
                          <ChevronRight size={12} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#303940] px-5 py-3">
          <p className="text-[10px] text-[#687580]">
            Showing {filteredSuppliers.length} of {suppliers.length} suppliers
          </p>

          <span className="flex items-center gap-1.5 text-[10px] text-[#687580]">
            <Activity size={12} className="text-[#36B6A5]" />
            Backend risk assessments
          </span>
        </div>
      </section>

      {/* Supplier Detail Panel */}
      {selectedSupplierDetails && (
        <section className="overflow-hidden rounded-xl border border-[#36B6A5]/30 bg-[#191E23]">
          <div className="flex items-center justify-between gap-3 border-b border-[#303940] p-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#36B6A5]">
                Supplier Intelligence Profile
              </p>

              <h2 className="mt-2 text-lg font-bold text-[#E5E7EB]">
                {selectedSupplierDetails.name}
              </h2>

              <p className="mt-1 text-xs text-[#9CA3AF]">
                {selectedSupplierDetails.supplier_code || `Supplier #${selectedSupplierDetails.id}`}
              </p>
            </div>

            <button
              onClick={() => setSelectedSupplier(null)}
              className="rounded-lg p-2 text-[#9CA3AF] transition hover:bg-[#20272D] hover:text-[#E5E7EB]"
              aria-label="Close supplier details"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailCard
              label="Risk Score"
              value={`${riskScore(selectedSupplierDetails.risk_score).toFixed(1)}/100`}
            />

            <DetailCard
              label="Risk Category"
              value={selectedSupplierDetails.risk_category || "Unknown"}
            />

            <DetailCard
              label="Historical Shipments"
              value={selectedSupplierDetails.total_shipments ?? 0}
            />

            <DetailCard
              label="Delay Rate"
              value={formatPercentage(selectedSupplierDetails.delay_rate)}
            />
          </div>

          <div className="mx-5 mb-5 rounded-lg border border-[#303940] bg-[#20272D] p-4">
            <p className="text-xs font-bold text-[#E5E7EB]">
              Assessment Confidence
            </p>

            <p className="mt-2 text-xs leading-5 text-[#9CA3AF]">
              {selectedSupplierDetails.historical_data_available
                ? "Historical shipment data is available for this supplier. The assessment incorporates recorded performance."
                : "This is a provisional assessment. Sufficient historical shipment performance data is not available to establish a reliable track record."}
            </p>
          </div>
        </section>
      )}

      {/* Shipment Risk */}
      <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303940] p-5">
          <div>
            <div className="flex items-center gap-2">
              <Truck size={17} className="text-[#36B6A5]" />

              <h2 className="text-sm font-bold text-[#E5E7EB]">
                Shipment Risk Monitoring
              </h2>
            </div>

            <p className="mt-1 text-xs text-[#9CA3AF]">
              Delivery status, route exposure and backend-generated delay risk scores.
            </p>
          </div>

          <span className="rounded-md border border-[#303940] bg-[#20272D] px-3 py-1.5 text-[10px] font-bold text-[#9CA3AF]">
            {shipments.length} SHIPMENTS
          </span>
        </div>

        <div className="border-b border-[#303940] p-5">
          <div className="relative max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
            />

            <input
              value={shipmentSearch}
              onChange={(event) => setShipmentSearch(event.target.value)}
              placeholder="Search shipment ID or route..."
              className="w-full rounded-lg border border-[#303940] bg-[#20272D] py-2.5 pl-10 pr-4 text-xs text-[#E5E7EB] outline-none transition placeholder:text-[#687580] focus:border-[#36B6A5]"
            />
          </div>
        </div>

        {filteredShipments.length === 0 ? (
          <EmptyState message="No matching shipment risk records." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#20272D]">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                  <th className="px-5 py-4">Shipment</th>
                  <th className="px-5 py-4">Route</th>
                  <th className="px-5 py-4">Expected Delivery</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Delay Risk</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#303940]">
                {filteredShipments.map((shipment) => {
                  const score = riskScore(shipment.delay_risk_score);

                  return (
                    <tr
                      key={shipment.id}
                      className="transition hover:bg-[#20272D]/60"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="text-xs font-bold text-[#E5E7EB]">
                          {shipment.shipment_number}
                        </p>

                        <p className="mt-1 text-[10px] text-[#687580]">
                          Record #{shipment.id}
                        </p>
                      </td>

                      <td className="min-w-44 px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-[#E5E7EB]">
                          <MapPin size={14} className="shrink-0 text-[#36B6A5]" />
                          {shipment.origin || "—"}
                        </div>

                        <p className="mt-1 pl-5 text-[10px] text-[#687580]">
                          → {shipment.destination || "—"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#9CA3AF]">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={13} className="text-[#687580]" />
                          {formatDate(shipment.expected_delivery_date)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${getDelayStyle(shipment.delay_status)}`}>
                          {shipment.delay_status || "Unknown"}
                        </span>
                      </td>

                      <td className="min-w-44 px-5 py-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#303940]">
                            <div
                              className={`h-full rounded-full ${
                                score >= 60
                                  ? "bg-[#E05D5D]"
                                  : score >= 30
                                    ? "bg-[#E5A33A]"
                                    : "bg-[#36B6A5]"
                              }`}
                              style={{ width: `${score}%` }}
                            />
                          </div>

                          <span className="whitespace-nowrap text-xs font-bold text-[#E5E7EB]">
                            {score.toFixed(0)}/100
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#303940] px-5 py-3">
          <p className="text-[10px] text-[#687580]">
            Showing {filteredShipments.length} of {shipments.length} shipments
          </p>

          <span className="flex items-center gap-1.5 text-[10px] text-[#687580]">
            <Activity size={12} className="text-[#36B6A5]" />
            Live backend records
          </span>
        </div>
      </section>

      {/* Historical Data Intelligence */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#36B6A5]/30 bg-[#36B6A5]/[0.06] p-5">
          <div className="flex items-center gap-2 text-[#48C9B7]">
            <CheckCircle2 size={18} />
            <h3 className="text-xs font-bold">
              Historical Data Available
            </h3>
          </div>

          <p className="mt-4 text-3xl font-bold text-[#E5E7EB]">
            {historicalCount}
          </p>

          <p className="mt-1 text-[10px] text-[#9CA3AF]">
            Suppliers with historical shipment records
          </p>
        </div>

        <div className="rounded-xl border border-[#E5A33A]/30 bg-[#E5A33A]/[0.06] p-5">
          <div className="flex items-center gap-2 text-[#E5A33A]">
            <AlertTriangle size={18} />
            <h3 className="text-xs font-bold">
              Provisional Assessments
            </h3>
          </div>

          <p className="mt-4 text-3xl font-bold text-[#E5E7EB]">
            {provisionalCount}
          </p>

          <p className="mt-1 text-[10px] text-[#9CA3AF]">
            Suppliers without historical performance data
          </p>
        </div>
      </section>

      {/* Assessment Methodology */}
      {provisionalCount > 0 && (
        <section className="flex gap-3 rounded-xl border border-[#E5A33A]/30 bg-[#E5A33A]/[0.06] p-5">
          <Info size={19} className="mt-0.5 shrink-0 text-[#E5A33A]" />

          <div>
            <p className="text-xs font-bold text-[#E5A33A]">
              Important: Limited Historical Supplier Data
            </p>

            <p className="mt-2 text-xs leading-5 text-[#9CA3AF]">
              {provisionalCount} supplier(s) currently have provisional risk assessments because sufficient historical shipment performance data is unavailable. These scores should not be interpreted as fully validated supplier reliability estimates.
            </p>
          </div>
        </section>
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303940] pt-4">
        <p className="flex items-center gap-2 text-[10px] text-[#687580]">
          <CheckCircle2 size={13} className="text-[#36B6A5]" />
          Risk metrics retrieved from the live backend
        </p>

        <p className="text-[10px] font-medium tracking-wider text-[#687580]">
          FORGEIQ · RISK INTELLIGENCE
        </p>
      </div>
    </div>
  );
}

// KPI Card
function SummaryCard({ title, value, description, icon, color }) {
  const styles = {
    teal: "bg-[#36B6A5]/10 text-[#36B6A5]",
    red: "bg-[#E05D5D]/10 text-[#E05D5D]",
    neutral: "bg-[#303940] text-[#9CA3AF]",
    amber: "bg-[#E5A33A]/10 text-[#E5A33A]",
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

// Risk Distribution Row
function RiskDistributionRow({ label, count, total, color, dot }) {
  const percentage =
    total > 0 ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xs font-semibold text-[#E5E7EB]">
          <span className={`h-2 w-2 rounded-full ${dot}`} />
          {label}
        </span>

        <span className="text-xs text-[#9CA3AF]">
          {count} <span className="text-[#687580]">({percentage.toFixed(0)}%)</span>
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-[#303940]">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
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

      <p className="mt-2 text-lg font-bold text-[#E5E7EB]">
        {value ?? "—"}
      </p>
    </div>
  );
}

// Empty State
function EmptyState({ message }) {
  return (
    <div className="p-12 text-center">
      <Package size={28} className="mx-auto text-[#46535C]" />

      <p className="mt-3 text-sm font-semibold text-[#E5E7EB]">
        No records available
      </p>

      <p className="mt-1 text-xs text-[#687580]">
        {message}
      </p>
    </div>
  );
}

export default RiskIntelligence;
