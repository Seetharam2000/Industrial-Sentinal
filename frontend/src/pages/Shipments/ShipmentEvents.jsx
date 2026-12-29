
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  X,
  MapPin,
  PackageCheck,
  Search,
  Truck,
  Activity,
  CalendarDays,
  CheckCircle2,
  LoaderCircle,
  ArrowRight,
  Navigation,
  History,
  CircleAlert,
} from "lucide-react";

import api from "../../services/api";

/* =========================================
   FORGEIQ DESIGN SYSTEM
========================================= */

const PANEL =
  "rounded-xl border border-[#303940] bg-[#191E23]";

const LABEL =
  "text-[10px] font-semibold uppercase tracking-[0.15em] text-[#89959E]";

const initialForm = {
  shipment_id: "",
  event_type: "",
  location: "",
  description: "",
};

/* =========================================
   DATA HELPERS
========================================= */

function getRecords(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.[key])) return data[key];

  return [];
}

/* =========================================
   SHIPMENT EVENTS
========================================= */

function ShipmentEvents() {
  const [events, setEvents] = useState([]);
  const [shipments, setShipments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [shipmentFilter, setShipmentFilter] = useState("all");

  /* =========================================
     FETCH EVENTS AND SHIPMENTS
  ========================================= */

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [eventResponse, shipmentResponse] = await Promise.all([
        api.get("/shipment-events/"),
        api.get("/shipments/"),
      ]);

      setEvents(getRecords(eventResponse.data, "events"));
      setShipments(getRecords(shipmentResponse.data, "shipments"));
    } catch (err) {
      console.error("Failed to load shipment events:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load shipment events. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* =========================================
     HELPERS
  ========================================= */

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getShipmentName = (shipmentId) => {
    const shipment = shipments.find(
      (item) => Number(item.id) === Number(shipmentId)
    );

    return (
      shipment?.shipment_number ||
      `Shipment #${shipmentId}`
    );
  };

  const getShipment = (shipmentId) =>
    shipments.find(
      (item) => Number(item.id) === Number(shipmentId)
    );

  /* =========================================
     EVENT CREATION
  ========================================= */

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

    try {
      setSaving(true);

      const payload = {
        shipment_id: Number(form.shipment_id),
        event_type: form.event_type.trim(),
        location: form.location.trim(),
        description: form.description.trim() || null,
      };

      await api.post("/shipment-events/", payload);

      setForm(initialForm);
      setShowForm(false);
      setSuccess("Shipment event recorded successfully.");

      await fetchData();
    } catch (err) {
      console.error("Event creation failed:", err);

      const detail = err.response?.data?.detail;

      setFormError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg).join(", ")
            : "Unable to create shipment event."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================
     SORT EVENTS
  ========================================= */

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) =>
          new Date(b.event_timestamp || 0) -
          new Date(a.event_timestamp || 0)
      ),
    [events]
  );

  /* =========================================
     SEARCH AND FILTER
  ========================================= */

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedEvents.filter((event) => {
      const matchesShipment =
        shipmentFilter === "all" ||
        Number(event.shipment_id) === Number(shipmentFilter);

      const shipment = shipments.find(
        (item) => Number(item.id) === Number(event.shipment_id)
      );

      const searchableText = [
        event.event_type,
        event.location,
        event.description,
        shipment?.shipment_number,
        event.shipment_id,
      ]
        .join(" ")
        .toLowerCase();

      return matchesShipment && searchableText.includes(query);
    });
  }, [sortedEvents, shipmentFilter, search, shipments]);

  /* =========================================
     SUMMARY METRICS
  ========================================= */

  const totalEvents = events.length;

  const uniqueShipments = new Set(
    events.map((event) => Number(event.shipment_id))
  ).size;

  const latestEvent = sortedEvents[0];

  const latestLocation = latestEvent?.location || "No activity";

  /* =========================================
     SUMMARY CARD DATA
  ========================================= */

  const summaryCards = [
    {
      title: "Total Events",
      value: totalEvents,
      description: "Recorded tracking milestones",
      icon: Activity,
      color: "teal",
    },
    {
      title: "Tracked Shipments",
      value: uniqueShipments,
      description: "Shipments with recorded events",
      icon: Truck,
      color: "neutral",
    },
    {
      title: "Registered Shipments",
      value: shipments.length,
      description: "Available shipment records",
      icon: PackageCheck,
      color: "amber",
    },
    {
      title: "Latest Location",
      value: latestLocation,
      description: latestEvent
        ? formatDate(latestEvent.event_timestamp)
        : "Waiting for tracking activity",
      icon: Navigation,
      color: "teal",
      compact: true,
    },
  ];

  /* =========================================
     MAIN PAGE
  ========================================= */

  return (
    <div className="space-y-6 pb-8 text-[#E5E7EB]">

      {/* PAGE HEADING */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#36B6A5]" />

            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#36B6A5]">
              Logistics Monitoring
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
            Shipment Event Tracking
          </h1>

          <p className="mt-2 text-xs text-[#89959E] md:text-sm">
            Monitor shipment movements, locations and operational milestones.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-[#303940] bg-[#191E23] px-4 py-2.5 text-xs font-semibold text-[#C5CDD3] transition hover:border-[#36B6A5]/40 hover:bg-[#20272D] disabled:opacity-50"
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
            className="inline-flex items-center gap-2 rounded-lg bg-[#36B6A5] px-4 py-2.5 text-xs font-bold text-[#09110F] transition hover:bg-[#48C9B7]"
          >
            <Plus size={16} />
            Record Event
          </button>
        </div>
      </section>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="flex items-center gap-3 rounded-lg border border-[#36B6A5]/25 bg-[#36B6A5]/[0.07] p-3 text-sm text-[#48C9B7]">
          <CheckCircle2 size={17} />
          {success}

          <button
            onClick={() => setSuccess("")}
            className="ml-auto rounded-md p-1 transition hover:bg-[#36B6A5]/10"
            aria-label="Dismiss success message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-[#E05D5D]/25 bg-[#E05D5D]/[0.07] p-3 text-sm text-[#E05D5D]">
          <CircleAlert size={17} />
          <span>{error}</span>

          <button
            onClick={fetchData}
            className="ml-auto shrink-0 text-xs font-bold underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      )}

      {/* SUMMARY METRICS */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <SummaryCard
            key={card.title}
            title={card.title}
            value={card.value}
            description={card.description}
            icon={<card.icon size={19} />}
            color={card.color}
            compact={card.compact}
          />
        ))}
      </section>

      {/* EVENT CREATION FORM */}

      {showForm && (
        <section className={`${PANEL} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-[#303940] px-5 py-5 md:px-6">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#36B6A5]">
                <Plus size={13} />
                New Tracking Record
              </div>

              <h2 className="mt-2 text-base font-bold text-white">
                Record Shipment Event
              </h2>

              <p className="mt-1 text-xs text-[#89959E]">
                Add a new movement or operational milestone.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-[#89959E] transition hover:bg-[#20272D] hover:text-white"
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <div className="p-5 md:p-6">
            {formError && (
              <div className="mb-5 flex items-center gap-2 rounded-lg border border-[#E05D5D]/25 bg-[#E05D5D]/[0.07] p-3 text-sm text-[#E05D5D]">
                <CircleAlert size={16} />
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <FormField label="Select Shipment">
                  <select
                    name="shipment_id"
                    value={form.shipment_id}
                    onChange={handleChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select shipment</option>

                    {shipments.map((shipment) => (
                      <option
                        key={shipment.id}
                        value={shipment.id}
                      >
                        {shipment.shipment_number ||
                          `Shipment #${shipment.id}`}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Event Type">
                  <input
                    name="event_type"
                    value={form.event_type}
                    onChange={handleChange}
                    placeholder="e.g. Shipment Dispatched"
                    minLength={2}
                    maxLength={100}
                    required
                    className="form-input"
                  />
                </FormField>

                <FormField label="Current Location">
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Chennai Distribution Hub"
                    minLength={2}
                    maxLength={150}
                    required
                    className="form-input"
                  />
                </FormField>

                <FormField label="Description (Optional)">
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter additional event details..."
                    rows={3}
                    className="form-input resize-y"
                  />
                </FormField>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#303940] pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-[#303940] px-5 py-2.5 text-xs font-semibold text-[#C5CDD3] transition hover:bg-[#20272D]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || shipments.length === 0}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#36B6A5] px-5 py-2.5 text-xs font-bold text-[#09110F] transition hover:bg-[#48C9B7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                  )}

                  {saving ? "Saving Event..." : "Save Event"}
                </button>
              </div>

              {shipments.length === 0 && (
                <p className="text-right text-xs text-[#E5A33A]">
                  Create a shipment before recording an event.
                </p>
              )}
            </form>
          </div>
        </section>
      )}

      {/* TIMELINE AND FILTERS */}

      <section className={`${PANEL} overflow-hidden`}>

        {/* TIMELINE HEADER */}

        <div className="border-b border-[#303940] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <History size={17} className="text-[#36B6A5]" />
                Shipment Activity Timeline
              </h2>

              <p className="mt-1 text-xs text-[#89959E]">
                Chronological history of shipment movements and events.
              </p>
            </div>

            <span className="rounded-md border border-[#303940] bg-[#20272D] px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#C5CDD3]">
              {filteredEvents.length} EVENTS
            </span>
          </div>

          {/* SEARCH AND SHIPMENT FILTER */}

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#687580]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search event, location or shipment..."
                className="form-input py-2.5 pl-10 text-xs"
              />
            </div>

            <select
              value={shipmentFilter}
              onChange={(event) =>
                setShipmentFilter(event.target.value)
              }
              className="form-input text-xs"
            >
              <option value="all">All Shipments</option>

              {shipments.map((shipment) => (
                <option key={shipment.id} value={shipment.id}>
                  {shipment.shipment_number ||
                    `Shipment #${shipment.id}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TIMELINE CONTENT */}

        <div className="p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12">
              <LoaderCircle
                size={28}
                className="animate-spin text-[#36B6A5]"
              />

              <p className="text-sm text-[#89959E]">
                Loading shipment activity...
              </p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#46535C] bg-[#14181C] p-10 text-center md:p-12">
              <PackageCheck
                size={32}
                className="mx-auto text-[#687580]"
              />

              <h3 className="mt-3 text-sm font-semibold text-[#E5E7EB]">
                No shipment events found
              </h3>

              <p className="mt-2 text-xs text-[#89959E]">
                {events.length === 0
                  ? "No tracking events have been recorded yet."
                  : "Try changing your search or shipment filter."}
              </p>

              {events.length === 0 && shipments.length > 0 && (
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#36B6A5] px-4 py-2.5 text-xs font-bold text-[#09110F] transition hover:bg-[#48C9B7]"
                >
                  <Plus size={15} />
                  Record First Event
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-0">
              {filteredEvents.map((item, index) => {
                const shipment = getShipment(item.shipment_id);

                return (
                  <div
                    key={item.id}
                    className="flex gap-3 md:gap-4"
                  >
                    {/* TIMELINE CONNECTOR */}

                    <div className="flex flex-col items-center">
                      <div className="z-10 rounded-full border border-[#36B6A5]/25 bg-[#36B6A5]/10 p-3 text-[#36B6A5]">
                        <PackageCheck size={18} />
                      </div>

                      {index !== filteredEvents.length - 1 && (
                        <div className="my-1 w-px flex-1 bg-[#303940]" />
                      )}
                    </div>

                    {/* EVENT CARD */}

                    <div className="mb-5 min-w-0 flex-1 rounded-xl border border-[#303940] bg-[#14181C] p-4 transition hover:border-[#36B6A5]/30">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-white">
                            {item.event_type}
                          </h3>

                          <p className="mt-1 text-xs font-semibold text-[#48C9B7]">
                            {getShipmentName(item.shipment_id)}
                          </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#303940] bg-[#20272D] px-2.5 py-1.5 text-[10px] font-medium text-[#89959E]">
                          <CalendarDays size={12} />
                          {formatDate(item.event_timestamp)}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 text-xs font-medium text-[#C5CDD3]">
                          <MapPin
                            size={14}
                            className="text-[#36B6A5]"
                          />

                          {item.location || "Location unavailable"}
                        </div>

                        {shipment && (
                          <div className="flex items-center gap-2 text-[11px] text-[#89959E]">
                            <Navigation size={12} />
                            {shipment.origin || "—"} →{" "}
                            {shipment.destination?.trim() || "—"}
                          </div>
                        )}
                      </div>

                      {item.description && (
                        <p className="mt-3 rounded-lg border border-[#303940] bg-[#191E23] p-3 text-xs leading-5 text-[#9CA3AF]">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-3 border-t border-[#303940] pt-3">
                        <span className="text-[10px] text-[#687580]">
                          Event ID: {item.id}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* TIMELINE FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303940] px-5 py-3">
          <p className="text-[10px] text-[#89959E]">
            Displaying {filteredEvents.length} of {events.length} events
          </p>

          <p className="flex items-center gap-1.5 text-[10px] text-[#36B6A5]">
            <Activity size={12} />
            Live database records
          </p>
        </div>
      </section>

      {/* PAGE FOOTER */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#303940] pt-4">
        <div className="flex items-center gap-2 text-[10px] text-[#89959E]">
          <CheckCircle2 size={13} className="text-[#36B6A5]" />
          FORGEIQ · Logistics Monitoring
        </div>

        <span className="text-[10px] tracking-[0.12em] text-[#687580]">
          INDUSTRIAL CONTROL TOWER · V1.0.0
        </span>
      </footer>
    </div>
  );
}

/* =========================================
   REUSABLE FORM FIELD
========================================= */

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[#C5CDD3]">
        {label}
      </span>

      {children}
    </label>
  );
}

/* =========================================
   REUSABLE SUMMARY CARD
========================================= */

function SummaryCard({
  title,
  value,
  description,
  icon,
  color,
  compact = false,
}) {
  const styles = {
    teal: "border-[#36B6A5]/15 bg-[#36B6A5]/10 text-[#36B6A5]",
    neutral: "border-[#89959E]/15 bg-[#89959E]/10 text-[#9CA3AF]",
    amber: "border-[#E5A33A]/15 bg-[#E5A33A]/10 text-[#E5A33A]",
  };

  return (
    <div className="rounded-xl border border-[#303940] bg-[#191E23] p-5 transition hover:border-[#46535C]">
      <div className="flex items-center justify-between gap-2">
        <p className={LABEL}>
          {title}
        </p>

        <div className={`rounded-lg border p-2.5 ${styles[color] || styles.teal}`}>
          {icon}
        </div>
      </div>

      <p
        className={`mt-4 font-bold tracking-tight text-white ${
          compact ? "truncate text-lg" : "text-3xl"
        }`}
        title={String(value)}
      >
        {value}
      </p>

      <p className="mt-2 text-[10px] text-[#89959E]">
        {description}
      </p>
    </div>
  );
}

export default ShipmentEvents;
