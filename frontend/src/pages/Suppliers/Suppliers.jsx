
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Users,
  CheckCircle,
  XCircle,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import api from "../../services/api";

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [riskData, setRiskData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getRecords = (data, keys = []) => {
    if (Array.isArray(data)) return data;

    for (const key of keys) {
      if (Array.isArray(data?.[key])) return data[key];
    }

    return [];
  };

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      setError("");

      const [supplierResponse, riskResponse] = await Promise.all([
        api.get("/suppliers/"),
        api.get("/risk-intelligence/suppliers"),
      ]);

      setSuppliers(
        getRecords(supplierResponse.data, ["data", "items", "suppliers"])
      );

      setRiskData(
        getRecords(riskResponse.data, ["data", "suppliers", "items"])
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
    riskData.find((item) => item.id === supplierId);

  const getRiskStyle = (category) => {
    switch (category?.toLowerCase()) {
      case "low":
        return "bg-green-100 text-green-700";
      case "medium":
        return "bg-amber-100 text-amber-700";
      case "high":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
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
      (item) => item.risk_category?.toLowerCase() === "high"
    ).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Supplier Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor supplier information, performance and risk intelligence.
          </p>
        </div>

        <button
          onClick={fetchSuppliers}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard
          title="Total Suppliers"
          value={suppliers.length}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Suppliers"
          value={activeSuppliers}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Inactive Suppliers"
          value={inactiveSuppliers}
          icon={XCircle}
          color="red"
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center gap-2">
          <ShieldCheck className="text-blue-600" size={22} />
          <div>
            <h2 className="font-semibold text-slate-900">
              Supplier Risk Distribution
            </h2>
            <p className="text-sm text-slate-500">
              Risk categories calculated by the backend intelligence engine.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Low Risk", value: riskCounts.low, color: "text-green-600" },
            { label: "Medium Risk", value: riskCounts.medium, color: "text-amber-600" },
            { label: "High Risk", value: riskCounts.high, color: "text-red-600" },
          ].map((risk) => (
            <div key={risk.label} className="rounded-lg bg-slate-50 p-5">
              <p className="text-sm text-slate-500">{risk.label}</p>
              <p className={`mt-2 text-2xl font-bold ${risk.color}`}>
                {risk.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900">All Suppliers</h2>
          <p className="mt-1 text-sm text-slate-500">
            Supplier records and risk assessments
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading supplier records...
          </div>
        ) : suppliers.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No suppliers found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Supplier Code</th>
                  <th className="px-5 py-4">Supplier Name</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Lead Time</th>
                  <th className="px-5 py-4">Risk Score</th>
                  <th className="px-5 py-4">Risk Category</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {suppliers.map((supplier) => {
                  const risk = getRisk(supplier.id);

                  return (
                    <tr key={supplier.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-5 py-4 font-semibold">
                        {supplier.supplier_code}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-900">
                        {supplier.name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {[supplier.city, supplier.country]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {supplier.lead_time_days ?? "—"} days
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {risk ? `${Number(risk.risk_score).toFixed(1)}/100` : "—"}
                      </td>

                      <td className="px-5 py-4">
                        {risk ? (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${getRiskStyle(risk.risk_category)}`}
                          >
                            {risk.risk_category}
                          </span>
                        ) : (
                          <span className="text-slate-400">Unavailable</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            supplier.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {supplier.is_active ? "Active" : "Inactive"}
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

      {riskData.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="text-blue-600" size={20} />
            <h2 className="font-semibold text-slate-900">
              Risk Intelligence Details
            </h2>
          </div>

          {riskData.map((risk) => (
            <div
              key={risk.id}
              className="border-b border-slate-100 py-4 last:border-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {risk.name} ({risk.supplier_code})
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {risk.historical_data_available
                      ? "Historical performance data available"
                      : "Provisional assessment — no historical data available"}
                  </p>
                </div>

                <span className="text-lg font-bold text-slate-900">
                  {Number(risk.risk_score).toFixed(1)}/100
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <p className="text-slate-500">
                  Total Shipments:{" "}
                  <span className="font-semibold text-slate-900">
                    {risk.total_shipments}
                  </span>
                </p>
                <p className="text-slate-500">
                  Delayed Shipments:{" "}
                  <span className="font-semibold text-slate-900">
                    {risk.delayed_shipments}
                  </span>
                </p>
                <p className="text-slate-500">
                  Delay Rate:{" "}
                  <span className="font-semibold text-slate-900">
                    {risk.delay_rate == null
                      ? "N/A"
                      : `${(risk.delay_rate * 100).toFixed(1)}%`}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={`rounded-lg p-3 ${styles[color]}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default Suppliers;
