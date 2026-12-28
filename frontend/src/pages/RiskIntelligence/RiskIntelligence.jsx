
import { useEffect, useState } from "react";
import {
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Truck,
  Users,
  Activity,
} from "lucide-react";
import api from "../../services/api";

function RiskIntelligence() {
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRiskData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/risk-intelligence/overview");
      setRiskData(response.data);
    } catch (err) {
      console.error("Failed to fetch risk intelligence:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load risk intelligence data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskData();
  }, []);

  const getRiskStyle = (category) => {
    const styles = {
      Low: "bg-green-100 text-green-700",
      Medium: "bg-amber-100 text-amber-700",
      High: "bg-red-100 text-red-700",
      Critical: "bg-red-200 text-red-900",
    };

    return styles[category] || "bg-slate-100 text-slate-600";
  };

  const getDelayStyle = (status) => {
    const styles = {
      Delayed: "bg-red-100 text-red-700",
      OnTrack: "bg-green-100 text-green-700",
      "On Track": "bg-green-100 text-green-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  const summary = riskData?.summary;
  const suppliers = riskData?.suppliers || [];
  const shipments = riskData?.shipments || [];

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading risk intelligence...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchRiskData}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-slate-500">
        Risk summary is unavailable.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Risk Intelligence
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor supplier reliability and shipment delay risks.
          </p>
        </div>

        <button
          onClick={fetchRiskData}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          title="Total Suppliers"
          value={summary.total_suppliers}
          icon={<Users size={22} />}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <SummaryCard
          title="High-Risk Suppliers"
          value={summary.high_risk_suppliers}
          icon={<AlertTriangle size={22} />}
          iconStyle="bg-red-50 text-red-600"
        />

        <SummaryCard
          title="Medium-Risk Suppliers"
          value={summary.medium_risk_suppliers}
          icon={<Activity size={22} />}
          iconStyle="bg-amber-50 text-amber-600"
        />

        <SummaryCard
          title="Total Shipments"
          value={summary.total_shipments}
          icon={<Truck size={22} />}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <SummaryCard
          title="Delayed Shipments"
          value={summary.delayed_shipments}
          icon={<AlertTriangle size={22} />}
          iconStyle="bg-red-50 text-red-600"
        />

        <SummaryCard
          title="Suppliers With Low Risk"
          value={suppliers.filter(
            (supplier) => supplier.risk_category === "Low"
          ).length}
          icon={<ShieldCheck size={22} />}
          iconStyle="bg-green-50 text-green-600"
        />
      </div>

      {/* Supplier Risk */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            Supplier Risk Assessment
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Risk scores calculated by the supplier risk engine.
          </p>
        </div>

        {suppliers.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            No supplier risk records available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Supplier</th>
                  <th className="px-6 py-4">Lead Time</th>
                  <th className="px-6 py-4">Total Shipments</th>
                  <th className="px-6 py-4">Delay Rate</th>
                  <th className="px-6 py-4">Risk Score</th>
                  <th className="px-6 py-4">Risk Category</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {suppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">
                        {supplier.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {supplier.supplier_code}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {supplier.lead_time_days} days
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {supplier.total_shipments}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {supplier.delay_rate == null
                        ? "N/A"
                        : `${(supplier.delay_rate * 100).toFixed(1)}%`}
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-900">
                        {Number(supplier.risk_score).toFixed(1)}/100
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getRiskStyle(supplier.risk_category)}`}
                      >
                        {supplier.risk_category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Shipment Risk */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            Shipment Risk Assessment
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Shipment status and delay risk scores.
          </p>
        </div>

        {shipments.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            No shipment risk records available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Shipment</th>
                  <th className="px-6 py-4">Route</th>
                  <th className="px-6 py-4">Expected Delivery</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Delay Risk Score</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {shipments.map((shipment) => (
                  <tr key={shipment.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {shipment.shipment_number}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {shipment.origin} → {shipment.destination}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {shipment.expected_delivery_date
                        ? new Date(
                            shipment.expected_delivery_date
                          ).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getDelayStyle(shipment.delay_status)}`}
                      >
                        {shipment.delay_status || "Unknown"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-red-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(
                                  0,
                                  Number(shipment.delay_risk_score) || 0
                                )
                              )}%`,
                            }}
                          />
                        </div>

                        <span className="font-semibold text-slate-900">
                          {shipment.delay_risk_score}/100
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Historical data notice */}
      {suppliers.some(
        (supplier) => !supplier.historical_data_available
      ) && (
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle
            size={20}
            className="shrink-0 text-amber-600"
          />
          <div>
            <p className="font-semibold text-amber-800">
              Limited historical supplier data
            </p>
            <p className="mt-1 text-sm text-amber-700">
              Some supplier risk scores are provisional because
              sufficient historical shipment data is not available.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon, iconStyle }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <div className={`rounded-lg p-3 ${iconStyle}`}>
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

export default RiskIntelligence;
