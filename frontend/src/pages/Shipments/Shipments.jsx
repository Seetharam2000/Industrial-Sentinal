
import { useEffect, useMemo, useState } from "react";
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
  Search,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  ArrowRight,
  Building2,
  Route,
  Activity,
} from "lucide-react";
import api from "../../services/api";

const panel = "rounded-xl border border-[#35404E] bg-[#222A35]";

const initialForm = {
  shipment_number: "",
  supplier_id: "",
  origin: "",
  destination: "",
  departure_date: "",
  expected_delivery_date: "",
  status: "pending",
};

const statusOptions = [
  { label: "All Shipments", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Transit", value: "in_transit" },
  { label: "Delayed", value: "delayed" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const statusStyles = {
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  in_transit: "bg-blue-500/10 text-blue-300 border-blue-500/30",
  delayed: "bg-red-500/10 text-red-300 border-red-500/30",
  delivered: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  cancelled: "bg-slate-500/10 text-slate-400 border-slate-500/30",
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

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [shipmentResponse, supplierResponse] = await Promise.all([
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

      if (results[1].status === "fulfilled") {
        const riskRecords = getRecords(
          results[1].value.data,
          "shipments"
        );

        const matchingRisk = riskRecords.find(
          (item) => Number(item.id) === Number(shipment.id)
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
    return (
      statusStyles[status?.toLowerCase()] ||
      "bg-slate-500/10 text-slate-400 border-slate-500/30"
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
      (supplier) => Number(supplier.id) === Number(supplierId)
    );

  const getRiskStyle = (score) => {
    if (score >= 60)
      return "text-red-300 bg-red-500/10 border-red-500/30";
    if (score >= 30)
      return "text-amber-300 bg-amber-500/10 border-amber-500/30";
    return "text-emerald-300 bg-emerald-500/10 border-emerald-500/30";
  };

  const delayedCount = shipments.filter(
    (shipment) => shipment.status?.toLowerCase() === "delayed"
  ).length;

  const inTransitCount = shipments.filter(
    (shipment) => shipment.status?.toLowerCase() === "in_transit"
  ).length;

  const deliveredCount = shipments.filter(
    (shipment) => shipment.status?.toLowerCase() === "delivered"
  ).length;

  const pendingCount = shipments.filter(
    (shipment) => shipment.status?.toLowerCase() === "pending"
  ).length;

  const filteredShipments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return shipments.filter((shipment) => {
      const matchesStatus =
        statusFilter === "all" ||
        shipment.status?.toLowerCase() === statusFilter;

      const supplierName =
        suppliers.find(
          (supplier) =>
            Number(supplier.id) === Number(shipment.supplier_id)
        )?.name || "";

      const searchableText = [
        shipment.shipment_number,
        shipment.origin,
        shipment.destination,
        shipment.status,
        supplierName,
        shipment.id,
      ]
        .join(" ")
        .toLowerCase();

      return matchesStatus && searchableText.includes(query);
    });
  }, [shipments, suppliers, search, statusFilter]);

  const riskScore = shipmentRisk?.delay_risk_score;
  const riskCategory = shipmentRisk?.delay_status;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">
              Logistics Operations
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-100">
            Shipment Registry
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Track shipment movements, delivery status and operational risk.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-[#465264] bg-[#293342] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-blue-400 hover:text-blue-300 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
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
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
          >
            <Plus size={16} />
            Create Shipment
          </button>
        </div>
      </section>

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      {/* Operational Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<Package size={19} />}
          title="Total Shipments"
          value={shipments.length}
          color="blue"
          description="All registered shipments"
        />

        <SummaryCard
          icon={<Clock size={19} />}
          title="Pending"
          value={pendingCount}
          color="amber"
          description="Awaiting movement"
        />

        <SummaryCard
          icon={<Truck size={19} />}
          title="In Transit"
          value={inTransitCount}
          color="indigo"
          description="Currently moving"
        />

        <SummaryCard
          icon={<AlertCircle size={19} />}
          title="Delayed"
          value={delayedCount}
          color="red"
          description="Require attention"
        />
      </section>

      {/* Delivered Metric */}
      <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-emerald-300">
            <CheckCircle2 size={19} />
          </div>

          <div>
            <p className="text-xs font-semibold text-emerald-200">
              Successfully Delivered
            </p>
            <p className="mt-1 text-[11px] text-emerald-400/80">
              Shipments marked as delivered
            </p>
          </div>
        </div>

        <span className="text-2xl font-bold text-emerald-300">
          {deliveredCount}
        </span>
      </div>

      {/* Create Shipment Form */}
      {showForm && (
        <section className={`${panel} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-[#35404E] px-6 py-5">
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Create New Shipment
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Register a new shipment in the supply chain.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-[#293342] hover:text-white"
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <div className="p-6">
            {formError && (
              <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                <CircleAlert size={16} />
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
                      <option key={supplier.id} value={supplier.id}>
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

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#35404E] pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-[#465264] px-5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-[#293342]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || suppliers.length === 0}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle size={15} className="animate-spin" />
                  )}
                  {saving ? "Creating..." : "Create Shipment"}
                </button>
              </div>

              {suppliers.length === 0 && (
                <p className="text-right text-xs text-amber-300">
                  A supplier must exist before creating a shipment.
                </p>
              )}
            </form>
          </div>
        </section>
      )}

      {/* Shipment Detail Panel */}
      {selectedShipment && (
        <section className="overflow-hidden rounded-xl border border-blue-500/30 bg-[#222A35]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#35404E] p-5">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-blue-400">
                <Activity size={13} />
                Shipment Tracking
              </div>

              <h2 className="mt-2 text-lg font-bold text-slate-100">
                {selectedShipment.shipment_number ||
                  `Shipment #${selectedShipment.id}`}
              </h2>
            </div>

            <button
              onClick={() => setSelectedShipment(null)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-[#293342] hover:text-white"
              aria-label="Close shipment details"
            >
              <X size={19} />
            </button>
          </div>

          {detailLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12">
              <LoaderCircle
                size={27}
                className="animate-spin text-blue-400"
              />
              <p className="text-sm text-slate-400">
                Loading tracking information...
              </p>
            </div>
          ) : (
            <div className="space-y-7 p-5">
              {detailError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {detailError}
                </div>
              )}

              {/* Shipment Information */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-100">
                  <Truck size={17} className="text-blue-400" />
                  Shipment Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

                  <div className="rounded-lg border border-[#35404E] bg-[#293342] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Current Status
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                        selectedShipment.status
                      )}`}
                    >
                      {selectedShipment.status?.replaceAll("_", " ") ||
                        "Unknown"}
                    </span>
                  </div>
                </div>
              </section>

              {/* Route */}
              <section className="rounded-xl border border-[#35404E] bg-[#1D2631] p-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-100">
                  <Route size={17} className="text-blue-400" />
                  Shipment Route
                </h3>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="min-w-[110px] flex-1 rounded-lg border border-[#35404E] bg-[#293342] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Origin
                    </p>
                    <p className="mt-2 text-sm font-bold text-slate-200">
                      {selectedShipment.origin || "—"}
                    </p>
                  </div>

                  <ArrowRight size={20} className="text-blue-400" />

                  <div className="min-w-[110px] flex-1 rounded-lg border border-[#35404E] bg-[#293342] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Destination
                    </p>
                    <p className="mt-2 text-sm font-bold text-slate-200">
                      {selectedShipment.destination?.trim() || "—"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Risk Assessment */}
              <section className="rounded-xl border border-[#35404E] bg-[#1D2631] p-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-100">
                  <ShieldCheck size={17} className="text-blue-400" />
                  Shipment Risk Assessment
                </h3>

                {shipmentRisk ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <DetailItem
                      label="Delay Status"
                      value={riskCategory || "Not available"}
                    />

                    <div className="rounded-lg border border-[#35404E] bg-[#293342] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Delay Risk Score
                      </p>

                      {riskScore !== undefined && riskScore !== null ? (
                        <span
                          className={`mt-2 inline-flex rounded-md border px-2.5 py-1 text-sm font-bold ${getRiskStyle(
                            riskScore
                          )}`}
                        >
                          {riskScore}/100
                        </span>
                      ) : (
                        <p className="mt-2 text-sm font-medium text-slate-400">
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
                  <p className="rounded-lg border border-[#35404E] bg-[#293342] p-4 text-sm text-slate-400">
                    Risk assessment is not currently available for this shipment.
                  </p>
                )}
              </section>

              {/* Event Timeline */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-100">
                  <Clock size={17} className="text-blue-400" />
                  Shipment Event Timeline
                </h3>

                {shipmentEvents.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#465264] bg-[#1D2631] p-8 text-center">
                    <MapPin
                      size={25}
                      className="mx-auto text-slate-500"
                    />
                    <p className="mt-3 text-sm font-medium text-slate-300">
                      No tracking events recorded
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Shipment movement events will appear here when recorded.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-0">
                    {shipmentEvents.map((event, index) => (
                      <div key={event.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="z-10 rounded-full border border-blue-500/30 bg-blue-500/10 p-2 text-blue-300">
                            <MapPin size={15} />
                          </div>

                          {index !== shipmentEvents.length - 1 && (
                            <div className="my-1 w-px flex-1 bg-[#465264]" />
                          )}
                        </div>

                        <div className="mb-4 min-w-0 flex-1 rounded-lg border border-[#35404E] bg-[#293342] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold text-slate-100">
                              {event.event_type}
                            </h4>

                            <span className="text-[10px] text-slate-500">
                              {formatDateTime(event.event_timestamp)}
                            </span>
                          </div>

                          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                            <MapPin size={12} />
                            {event.location || "Location unavailable"}
                          </p>

                          {event.description && (
                            <p className="mt-2 text-xs leading-5 text-slate-400">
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
        </section>
      )}

      {/* Shipment Registry */}
      <section className={`${panel} overflow-hidden`}>
        <div className="border-b border-[#35404E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                All Shipments
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Search and filter registered shipments
              </p>
            </div>

            <span className="rounded-md border border-[#465264] bg-[#293342] px-3 py-1.5 text-[10px] font-bold tracking-wide text-slate-300">
              {filteredShipments.length} RECORDS
            </span>
          </div>

          <div className="mt-5 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search shipment ID, route or supplier..."
                className="w-full rounded-lg border border-[#3A4553] bg-[#293342] py-2.5 pl-10 pr-4 text-xs text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-400"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setStatusFilter(option.value)}
                  className={`rounded-lg border px-3 py-2 text-[10px] font-semibold transition ${
                    statusFilter === option.value
                      ? "border-blue-500 bg-blue-600 text-white"
                      : "border-[#465264] bg-[#293342] text-slate-300 hover:border-blue-400/60 hover:text-blue-300"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-400">
            <LoaderCircle
              size={19}
              className="animate-spin text-blue-400"
            />
            Loading shipment records...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <AlertCircle
              size={28}
              className="mx-auto text-red-400"
            />
            <p className="mt-3 text-sm text-red-300">{error}</p>
            <button
              onClick={fetchData}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Try Again
            </button>
          </div>
        ) : filteredShipments.length === 0 ? (
          <div className="p-12 text-center">
            <Package
              size={30}
              className="mx-auto text-slate-500"
            />
            <p className="mt-3 text-sm font-semibold text-slate-300">
              No matching shipments found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try changing your search term or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#1D2631]">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Shipment</th>
                  <th className="px-5 py-4">Route</th>
                  <th className="px-5 py-4">Supplier</th>
                  <th className="px-5 py-4">Departure</th>
                  <th className="px-5 py-4">Expected Delivery</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#35404E]">
                {filteredShipments.map((shipment) => {
                  const supplier = getSupplier(shipment.supplier_id);

                  return (
                    <tr
                      key={shipment.id}
                      className="transition hover:bg-[#293342]/70"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="text-xs font-bold text-slate-100">
                          {shipment.shipment_number || `#${shipment.id}`}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          Record #{shipment.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                          <MapPin
                            size={13}
                            className="shrink-0 text-slate-500"
                          />
                          {shipment.origin || "—"}
                        </div>
                        <p className="ml-5 mt-1 text-[10px] text-slate-500">
                          → {shipment.destination?.trim() || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                          <Building2
                            size={13}
                            className="text-slate-500"
                          />
                          {supplier?.name ||
                            `Supplier #${shipment.supplier_id}`}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400">
                        {formatDate(shipment.departure_date)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400">
                        {formatDate(shipment.expected_delivery_date)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-md border px-2.5 py-1 text-[10px] font-bold capitalize ${getStatusStyle(
                            shipment.status
                          )}`}
                        >
                          {shipment.status?.replaceAll("_", " ") ||
                            "Unknown"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => viewDetails(shipment)}
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-[10px] font-bold text-blue-300 transition hover:bg-blue-500/20"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#35404E] px-5 py-3">
          <p className="text-[10px] text-slate-500">
            Displaying {filteredShipments.length} of {shipments.length} shipments
          </p>
          <p className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <Activity size={12} className="text-emerald-400" />
            Live database records
          </p>
        </div>
      </section>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-slate-300">
        {label}
      </span>
      {children}
    </label>
  );
}

function SummaryCard({ icon, title, value, color, description }) {
  const styles = {
    blue: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    red: "bg-red-500/10 text-red-300 border-red-500/20",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    indigo: "bg-violet-500/10 text-violet-300 border-violet-500/20",
  };

  return (
    <div className={`${panel} p-5 transition hover:border-[#465264]`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {title}
        </p>
        <div className={`rounded-lg border p-2.5 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums text-slate-100">
        {value}
      </p>

      <p className="mt-2 text-[10px] text-slate-500">
        {description}
      </p>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="rounded-lg border border-[#35404E] bg-[#293342] p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold text-slate-200">
        {value ?? "—"}
      </p>
    </div>
  );
}

export default Shipments;
