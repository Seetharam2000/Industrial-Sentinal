
import { useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  X,
  MapPin,
  Clock,
  PackageCheck,
} from "lucide-react";
import api from "../../services/api";

const initialForm = {
  shipment_id: "",
  event_type: "",
  location: "",
  description: "",
};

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

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [eventResponse, shipmentResponse] = await Promise.all([
        api.get("/shipment-events/"),
        api.get("/shipments/"),
      ]);

      const getRecords = (data, key) =>
        Array.isArray(data)
          ? data
          : data?.items ?? data?.[key] ?? [];

      setEvents(getRecords(eventResponse.data, "events"));
      setShipments(getRecords(shipmentResponse.data, "shipments"));
    } catch (err) {
      console.error("Failed to load shipment events:", err);
      setError("Unable to load shipment events.");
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

  const getShipmentName = (shipmentId) => {
    const shipment = shipments.find(
      (item) => item.id === shipmentId
    );

    return shipment?.shipment_number || `Shipment #${shipmentId}`;
  };

  const sortedEvents = [...events].sort(
    (a, b) =>
      new Date(b.event_timestamp) - new Date(a.event_timestamp)
  );

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Shipment Event Tracking
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track shipment movements and operational milestones.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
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
            Add Event
          </button>
        </div>
      </div>

      {/* Messages */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Event creation form */}
      {showForm && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Record Shipment Event
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add a new tracking milestone.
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
                    <option key={shipment.id} value={shipment.id}>
                      {shipment.shipment_number}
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

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-200 px-5 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || shipments.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Event"}
              </button>
            </div>

            {shipments.length === 0 && (
              <p className="text-right text-xs text-amber-600">
                Create a shipment before recording an event.
              </p>
            )}

          </form>
        </div>
      )}

      {/* Event Timeline */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="font-bold text-slate-900">
            Shipment Event Timeline
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest recorded shipment events
          </p>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading events...
          </p>
        ) : sortedEvents.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No shipment events recorded yet.
          </p>
        ) : (
          <div className="space-y-6">
            {sortedEvents.map((item) => (
              <div key={item.id} className="flex gap-4">

                <div className="flex flex-col items-center">
                  <div className="rounded-full bg-blue-50 p-3 text-blue-600">
                    <PackageCheck size={20} />
                  </div>
                  <div className="mt-2 h-full w-px bg-slate-200" />
                </div>

                <div className="min-w-0 flex-1 rounded-lg border border-slate-100 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {item.event_type}
                    </h3>
                    <span className="text-xs text-slate-400">
                      {formatDate(item.event_timestamp)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-medium text-blue-700">
                    {getShipmentName(item.shipment_id)}
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={15} />
                    {item.location}
                  </div>

                  {item.description && (
                    <p className="mt-3 text-sm text-slate-600">
                      {item.description}
                    </p>
                  )}
                </div>

              </div>
            ))}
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

export default ShipmentEvents;
