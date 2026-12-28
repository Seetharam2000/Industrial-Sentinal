
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Package,
  AlertCircle,
  Plus,
  X,
  Eye,
  MapPin,
  Clock,
  Truck,
  ShieldCheck,
} from "lucide-react";
import api from "../../services/api";

const initialForm = {
  shipment_number: "",
  supplier_id: "",
  origin: "",
  destination: "",
  departure_date: "",
  expected_delivery_date: "",
  status: "pending",
};

function getRecords(response, key) {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.[key])) return data[key];

  return [];
}

function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedShipment, setSelectedShipment] = useState(null);
  const [shipmentEvents, setShipmentEvents] = useState([]);
  const [shipmentRisk, setShipmentRisk] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [shipmentResponse, supplierResponse] =
        await Promise.all([
          api.get("/shipments/"),
          api.get("/suppliers/"),
        ]);

      setShipments(getRecords(shipmentResponse.data, "shipments"));
      setSuppliers(getRecords(supplierResponse.data, "suppliers"));
    } catch (err) {
      console.error("Failed to fetch shipment data:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load shipment or supplier records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    if (
      new Date(form.expected_delivery_date) <
      new Date(form.departure_date)
    ) {
      setFormError(
        "Expected delivery date cannot precede departure date."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        supplier_id: Number(form.supplier_id),
      };

      await api.post("/shipments/", payload);

      setForm(initialForm);
      setShowForm(false);
      setSuccess("Shipment created successfully.");

      await fetchData();
    } catch (err) {
      console.error("Shipment creation failed:", err);

      const detail = err.response?.data?.detail;

      setFormError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg).join(", ")
            : "Unable to create shipment. Please check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  // Load events and risk data for the selected shipment.
  const viewDetails = async (shipment) => {
    setSelectedShipment(shipment);
    setShipmentEvents([]);
    setShipmentRisk(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const results = await Promise.allSettled([
        api.get("/shipment-events/"),
        api.get("/risk-intelligence/shipments"),
      ]);

      // Shipment events
      if (results[0].status === "fulfilled") {
        const events = getRecords(
          results[0].value.data,
          "events"
        );

        const filteredEvents = events
          .filter(
            (event) =>
              Number(event.shipment_id) === Number(shipment.id)
          )
          .sort(
            (a, b) =>
              new Date(b.event_timestamp) -
              new Date(a.event_timestamp)
          );

        setShipmentEvents(filteredEvents);
      } else {
        console.error(
          "Could not load shipment events:",
          results[0].reason
        );
      }

      // Shipment risk assessment
      if (results[1].status === "fulfilled") {
        const riskRecords = getRecords(
          results[1].value.data,
          "shipments"
        );

        const matchingRisk = riskRecords.find(
          (item) =>
            Number(item.id) === Number(shipment.id)
        );

        setShipmentRisk(matchingRisk || null);
      } else {
        console.error(
          "Could not load shipment risk:",
          results[1].reason
        );
      }

      if (results.every((result) => result.status === "rejected")) {
        setDetailError(
          "Could not load tracking and risk information. Please try again."
        );
      }
    } catch (err) {
      console.error("Shipment detail loading failed:", err);
      setDetailError("Unable to load shipment details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700",
      in_transit: "bg-blue-100 text-blue-700",
      delayed: "bg-red-100 text-red-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-slate-100 text-slate-600",
    };

    return (
      styles[status?.toLowerCase()] ||
      "bg-slate-100 text-slate-600"
    );
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSupplier = (supplierId) =>
    suppliers.find(
      (supplier) =>
        Number(supplier.id) === Number(supplierId)
    );

  const delayedCount = shipments.filter(
    (shipment) =>
      shipment.status?.toLowerCase() === "delayed"
  ).length;

  const riskScore = shipmentRisk?.delay_risk_score;
  const riskCategory = shipmentRisk?.delay_status;

  const getRiskStyle = (score) => {
    if (score >= 60) return "text-red-600 bg-red-50";
    if (score >= 30) return "text-amber-600 bg-amber-50";
    return "text-green-600 bg-green-50";
  };

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Shipment Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track and monitor your shipments in real time.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => {
              setFormError("");
              setSuccess("");
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Create Shipment
          </button>
        </div>
      </div>

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Create shipment form */}
      {showForm && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Create New Shipment
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter shipment information below.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          {formError && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <FormField label="Shipment Number">
                <input
                  name="shipment_number"
                  value={form.shipment_number}
                  onChange={handleChange}
                  placeholder="e.g. SHIP004"
                  minLength={2}
                  maxLength={50}
                  required
                  className="form-input"
                />
              </FormField>

              <FormField label="Supplier">
                <select
                  name="supplier_id"
                  value={form.supplier_id}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((supplier) => (
                    <option
                      key={supplier.id}
                      value={supplier.id}
                    >
                      {supplier.name} ({supplier.supplier_code})
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Origin">
                <input
                  name="origin"
                  value={form.origin}
                  onChange={handleChange}
                  placeholder="e.g. Chennai"
                  minLength={2}
                  maxLength={150}
                  required
                  className="form-input"
                />
              </FormField>

              <FormField label="Destination">
                <input
                  name="destination"
                  value={form.destination}
                  onChange={handleChange}
                  placeholder="e.g. Bangalore"
                  minLength={2}
                  maxLength={150}
                  required
                  className="form-input"
                />
              </FormField>

              <FormField label="Departure Date">
                <input
                  type="date"
                  name="departure_date"
                  value={form.departure_date}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
              </FormField>

              <FormField label="Expected Delivery Date">
                <input
                  type="date"
                  name="expected_delivery_date"
                  value={form.expected_delivery_date}
                  onChange={handleChange}
                  min={form.departure_date || undefined}
                  required
                  className="form-input"
                />
              </FormField>

              <FormField label="Shipment Status">
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="pending">Pending</option>
                  <option value="in_transit">In Transit</option>
                  <option value="delayed">Delayed</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </FormField>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-200 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || suppliers.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Shipment"}
              </button>
            </div>

            {suppliers.length === 0 && (
              <p className="text-right text-xs text-amber-600">
                A supplier must exist before creating a shipment.
              </p>
            )}
          </form>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SummaryCard
          icon={<Package size={22} />}
          title="Total Shipments"
          value={shipments.length}
          color="blue"
        />

        <SummaryCard
          icon={<AlertCircle size={22} />}
          title="Delayed Shipments"
          value={delayedCount}
          color="red"
        />
      </div>

      {/* Shipment details */}
      {selectedShipment && (
        <div className="rounded-xl border border-blue-200 bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-sm text-slate-500">
                Shipment tracking details
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {selectedShipment.shipment_number}
              </h2>
            </div>

            <button
              onClick={() => setSelectedShipment(null)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          {detailLoading ? (
            <div className="py-10 text-center text-slate-500">
              Loading shipment details...
            </div>
          ) : (
            <div className="space-y-6 pt-5">

              {detailError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {detailError}
                </p>
              )}

              {/* Shipment information */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                  <Truck size={18} className="text-blue-600" />
                  Shipment Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <DetailItem
                    label="Origin"
                    value={selectedShipment.origin}
                  />

                  <DetailItem
                    label="Destination"
                    value={selectedShipment.destination?.trim()}
                  />

                  <DetailItem
                    label="Supplier"
                    value={
                      getSupplier(selectedShipment.supplier_id)?.name ||
                      `Supplier #${selectedShipment.supplier_id}`
                    }
                  />

                  <DetailItem
                    label="Departure Date"
                    value={formatDate(selectedShipment.departure_date)}
                  />

                  <DetailItem
                    label="Expected Delivery"
                    value={formatDate(
                      selectedShipment.expected_delivery_date
                    )}
                  />

                  <DetailItem
                    label="Actual Delivery"
                    value={formatDate(
                      selectedShipment.actual_delivery_date
                    )}
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Current Status
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                        selectedShipment.status
                      )}`}
                    >
                      {selectedShipment.status?.replaceAll("_", " ")}
                    </span>
                  </div>
                </div>
              </section>

              {/* Risk assessment */}
              <section className="rounded-xl border border-slate-200 p-5">
                <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                  <ShieldCheck size={18} className="text-blue-600" />
                  Shipment Risk Assessment
                </h3>

                {shipmentRisk ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    <DetailItem
                      label="Delay Status"
                      value={riskCategory || "Not available"}
                    />

                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">
                        Delay Risk Score
                      </p>

                      {riskScore !== undefined && riskScore !== null ? (
                        <span
                          className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-bold ${getRiskStyle(
                            riskScore
                          )}`}
                        >
                          {riskScore}/100
                        </span>
                      ) : (
                        <p className="mt-1 font-medium text-slate-800">
                          Not available
                        </p>
                      )}
                    </div>

                    <DetailItem
                      label="Planned Transit"
                      value={
                        shipmentRisk.planned_transit_days !== undefined &&
                        shipmentRisk.planned_transit_days !== null
                          ? `${shipmentRisk.planned_transit_days} days`
                          : "Not available"
                      }
                    />
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Risk assessment is not currently available for this shipment.
                  </p>
                )}
              </section>

              {/* Event timeline */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                  <Clock size={18} className="text-blue-600" />
                  Shipment Event Timeline
                </h3>

                {shipmentEvents.length === 0 ? (
                  <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
                    No events have been recorded for this shipment yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {shipmentEvents.map((event) => (
                      <div
                        key={event.id}
                        className="flex gap-4 rounded-lg border border-slate-100 p-4"
                      >
                        <div className="rounded-full bg-blue-50 p-3 text-blue-600">
                          <MapPin size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap justify-between gap-2">
                            <h4 className="font-semibold text-slate-900">
                              {event.event_type}
                            </h4>

                            <span className="text-xs text-slate-400">
                              {formatDateTime(event.event_timestamp)}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-slate-600">
                            {event.location}
                          </p>

                          {event.description && (
                            <p className="mt-2 text-sm text-slate-500">
                              {event.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {/* Shipment table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            All Shipments
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading shipment records...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchData}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : shipments.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No shipment records found in the database.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Shipment ID</th>
                  <th className="px-6 py-4">Origin</th>
                  <th className="px-6 py-4">Destination</th>
                  <th className="px-6 py-4">Departure</th>
                  <th className="px-6 py-4">Expected Delivery</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {shipments.map((shipment) => (
                  <tr
                    key={shipment.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                      {shipment.shipment_number || `#${shipment.id}`}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {shipment.origin || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {shipment.destination?.trim() || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatDate(shipment.departure_date)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatDate(shipment.expected_delivery_date)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                          shipment.status
                        )}`}
                      >
                        {shipment.status?.replaceAll("_", " ") || "Unknown"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => viewDetails(shipment)}
                        className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50"
                      >
                        <Eye size={15} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function SummaryCard({ icon, title, value, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <div className={`rounded-lg p-3 ${styles[color]}`}>
          {icon}
        </div>

        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-medium text-slate-800">
        {value ?? "—"}
      </p>
    </div>
  );
}

export default Shipments;
