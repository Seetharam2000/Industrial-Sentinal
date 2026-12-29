
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Package,
  RotateCcw,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";

import api from "../../services/api";

const initialForm = {
  scheduled_days: 4,
  shipping_mode: "Standard Class",
  payment_type: "DEBIT",
  customer_segment: "Consumer",
  market: "Pacific Asia",
  order_region: "Southeast Asia",
  order_country: "Indonesia",
  item_count: 2,
  total_quantity: 3,
  average_discount: 10,
  maximum_discount: 15,
  average_product_price: 100,
  total_order_value: 270,
  order_month: 6,
  order_day_of_week: 2,
};

const shippingModes = [
  "First Class",
  "Same Day",
  "Second Class",
  "Standard Class",
];

const paymentTypes = ["DEBIT"];

const customerSegments = ["Consumer", "Corporate", "Home Office"];

const markets = [
  "Africa",
  "Europe",
  "LATAM",
  "Pacific Asia",
  "USCA",
];

const orderRegions = [
  "Canada",
  "Caribbean",
  "Central Africa",
  "Central America",
  "Central Asia",
  "East Africa",
  "East of USA",
  "Eastern Asia",
  "Eastern Europe",
  "North Africa",
  "Northern Europe",
  "Oceania",
  "South America",
  "South Asia",
  "South of  USA ",
  "Southeast Asia",
  "Southern Africa",
  "Southern Europe",
  "US Center ",
  "West Africa",
  "West Asia",
  "West of USA ",
  "Western Europe",
];

const orderCountries = [
  "Afganistán", "Albania", "Alemania", "Angola",
  "Arabia Saudí", "Argelia", "Argentina", "Australia",
  "Austria", "Azerbaiyán", "Bangladés", "Barbados",
  "Belice", "Benín", "Bielorrusia", "Bolivia",
  "Bosnia y Herzegovina", "Brasil", "Bulgaria",
  "Burkina Faso", "Bélgica", "Camboya", "Camerún",
  "Canada", "Chad", "Chile", "China", "Chipre",
  "Colombia", "Corea del Sur", "Costa Rica",
  "Costa de Marfil", "Croacia", "Cuba", "Dinamarca",
  "Ecuador", "Egipto", "El Salvador",
  "Emiratos Árabes Unidos", "Eslovaquia", "Eslovenia",
  "España", "Estados Unidos", "Estonia", "Etiopía",
  "Filipinas", "Finlandia", "Francia", "Gabón",
  "Georgia", "Ghana", "Grecia", "Guadalupe",
  "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haití", "Honduras", "Hong Kong", "Hungría",
  "India", "Indonesia", "Irak", "Irlanda", "Irán",
  "Israel", "Italia", "Jamaica", "Japón", "Jordania",
  "Kazajistán", "Kenia", "Kirguistán", "Laos",
  "Lesoto", "Liberia", "Libia", "Lituania",
  "Luxemburgo", "Líbano", "Macedonia", "Madagascar",
  "Malasia", "Mali", "Marruecos", "Martinica",
  "Mauritania", "Moldavia", "Mongolia", "Montenegro",
  "Mozambique", "Myanmar (Birmania)", "México",
  "Namibia", "Nepal", "Nicaragua", "Nigeria",
  "Noruega", "Nueva Zelanda", "Níger", "Omán",
  "Pakistán", "Panamá", "Papúa Nueva Guinea",
  "Paraguay", "Países Bajos", "Perú", "Polonia",
  "Portugal", "Qatar", "Reino Unido",
  "República Centroafricana", "República Checa",
  "República Democrática del Congo",
  "República Dominicana", "República de Gambia",
  "República del Congo", "Ruanda", "Rumania", "Rusia",
  "Senegal", "Sierra Leona", "Singapur", "Siria",
  "Somalia", "Sri Lanka", "SudAfrica", "Sudán",
  "Suecia", "Suiza", "Surinam", "Tailandia",
  "Taiwán", "Tanzania", "Tayikistán", "Togo",
  "Trinidad y Tobago", "Turkmenistán", "Turquía",
  "Túnez", "Ucrania", "Uganda", "Uruguay",
  "Uzbekistán", "Venezuela", "Vietnam", "Yemen",
  "Yibuti", "Zambia", "Zimbabue",
];

const months = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const inputGroups = [
  {
    title: "Shipment Information",
    description: "Delivery schedule and shipping configuration.",
    icon: Truck,
    fields: [
      {
        name: "scheduled_days",
        label: "Scheduled Delivery Days",
        type: "number",
        min: 0,
        step: 1,
        suffix: "days",
      },
      {
        name: "shipping_mode",
        label: "Shipping Mode",
        type: "select",
        options: shippingModes,
      },
    ],
  },
  {
    title: "Customer & Market",
    description: "Customer classification and geographical information.",
    icon: Package,
    fields: [
      {
        name: "payment_type",
        label: "Payment Type",
        type: "select",
        options: paymentTypes,
      },
      {
        name: "customer_segment",
        label: "Customer Segment",
        type: "select",
        options: customerSegments,
      },
      {
        name: "market",
        label: "Market",
        type: "select",
        options: markets,
      },
      {
        name: "order_region",
        label: "Order Region",
        type: "select",
        options: orderRegions,
      },
      {
        name: "order_country",
        label: "Order Country",
        type: "select",
        options: orderCountries,
      },
    ],
  },
  {
    title: "Order & Commercial Details",
    description: "Product quantities, discounts and transaction value.",
    icon: Activity,
    fields: [
      {
        name: "item_count",
        label: "Item Count",
        type: "number",
        min: 1,
        step: 1,
      },
      {
        name: "total_quantity",
        label: "Total Quantity",
        type: "number",
        min: 1,
        step: 1,
      },
      {
        name: "average_discount",
        label: "Average Discount",
        type: "number",
        min: 0,
        step: "any",
      },
      {
        name: "maximum_discount",
        label: "Maximum Discount",
        type: "number",
        min: 0,
        step: "any",
      },
      {
        name: "average_product_price",
        label: "Average Product Price",
        type: "number",
        min: 0,
        step: "any",
      },
      {
        name: "total_order_value",
        label: "Total Order Value",
        type: "number",
        min: 0,
        step: "any",
      },
    ],
  },
  {
    title: "Order Timing",
    description: "Temporal information used by the prediction model.",
    icon: CalendarDays,
    fields: [
      {
        name: "order_month",
        label: "Order Month",
        type: "select",
        options: months.map((month, index) => ({
          label: month,
          value: index + 1,
        })),
      },
      {
        name: "order_day_of_week",
        label: "Order Day of Week",
        type: "select",
        options: weekdays.map((day, index) => ({
          label: day,
          value: index,
        })),
      },
    ],
  },
];

function Field({ field, value, onChange }) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={field.name}
        className="block text-sm font-medium text-[#C5CDD2]"
      >
        {field.label}
      </label>

      <div className="relative">
        {field.type === "select" ? (
          <select
            id={field.name}
            name={field.name}
            value={value}
            onChange={onChange}
            required
            className="w-full rounded-lg border border-[#303940] bg-[#111619] px-3 py-2.5 text-sm text-[#E5E7EB] outline-none transition focus:border-[#36B6A5] focus:ring-2 focus:ring-[#36B6A5]/10"
          >
            {field.options.map((option) => {
              const isObject = typeof option === "object";

              return (
                <option
                  key={isObject ? option.value : option}
                  value={isObject ? option.value : option}
                >
                  {isObject ? option.label : option}
                </option>
              );
            })}
          </select>
        ) : (
          <input
            id={field.name}
            name={field.name}
            type={field.type}
            min={field.min}
            max={field.max}
            step={field.step}
            value={value}
            onChange={onChange}
            required
            className="w-full rounded-lg border border-[#303940] bg-[#111619] px-3 py-2.5 text-sm text-[#E5E7EB] outline-none transition placeholder:text-[#687580] focus:border-[#36B6A5] focus:ring-2 focus:ring-[#36B6A5]/10"
          />
        )}

        {field.suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#687580]">
            {field.suffix}
          </span>
        )}
      </div>

      {field.hint && (
        <p className="text-xs text-[#687580]">{field.hint}</p>
      )}
    </div>
  );
}

function Section({ group, form, onChange }) {
  const Icon = group.icon;

  return (
    <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
      <div className="flex items-start gap-3 border-b border-[#303940] px-5 py-4">
        <div className="rounded-lg bg-[#36B6A5]/10 p-2">
          <Icon size={19} className="text-[#36B6A5]" />
        </div>

        <div>
          <h3 className="font-semibold text-[#E5E7EB]">
            {group.title}
          </h3>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {group.description}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {group.fields.map((field) => (
          <Field
            key={field.name}
            field={field}
            value={form[field.name]}
            onChange={onChange}
          />
        ))}
      </div>
    </section>
  );
}

function PredictionResult({ result }) {
  const probability = Number(result.delay_probability) * 100;
  const threshold = Number(result.threshold) * 100;

  const delayed = result.predicted_label === 1;
  const highRisk = result.risk_level === "High";
  const mediumRisk = result.risk_level === "Medium";

  const riskColor = highRisk
    ? "text-[#E05D5D]"
    : mediumRisk
      ? "text-[#E5A33A]"
      : "text-[#36B6A5]";

  const riskBackground = highRisk
    ? "bg-[#E05D5D]/10 border-[#E05D5D]/25"
    : mediumRisk
      ? "bg-[#E5A33A]/10 border-[#E5A33A]/25"
      : "bg-[#36B6A5]/10 border-[#36B6A5]/25";

  return (
    <section className="overflow-hidden rounded-xl border border-[#303940] bg-[#191E23]">
      <div className="flex items-center justify-between border-b border-[#303940] px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#36B6A5]">
            Model Output
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#E5E7EB]">
            Shipment Prediction
          </h2>
        </div>

        <div className="rounded-lg bg-[#36B6A5]/10 p-2">
          <Activity size={20} className="text-[#36B6A5]" />
        </div>
      </div>

      <div className="space-y-6 p-5">
        <div className={`rounded-xl border p-5 ${riskBackground}`}>
          <div className="flex items-center gap-3">
            {delayed ? (
              <AlertTriangle size={25} className={riskColor} />
            ) : (
              <CheckCircle2 size={25} className={riskColor} />
            )}

            <div>
              <p className="text-xs uppercase tracking-wider text-[#9CA3AF]">
                Predicted Delivery Status
              </p>
              <h3 className={`mt-1 text-xl font-bold ${riskColor}`}>
                {result.prediction}
              </h3>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-current/10 pt-4">
            <span className="text-sm text-[#9CA3AF]">
              Risk Classification
            </span>
            <span className={`font-semibold ${riskColor}`}>
              {result.risk_level} Risk
            </span>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-end justify-between">
            <div>
              <p className="text-sm font-medium text-[#C5CDD2]">
                Delay Probability
              </p>
              <p className="mt-1 text-xs text-[#687580]">
                Model-estimated probability of late delivery
              </p>
            </div>

            <span className="text-3xl font-bold tabular-nums text-[#E5E7EB]">
              {probability.toFixed(2)}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[#303940]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                highRisk
                  ? "bg-[#E05D5D]"
                  : mediumRisk
                    ? "bg-[#E5A33A]"
                    : "bg-[#36B6A5]"
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, probability))}%`,
              }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-[#687580]">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-[#303940] bg-[#111619] p-4">
            <p className="text-xs text-[#9CA3AF]">Decision Threshold</p>
            <p className="mt-2 text-xl font-semibold text-[#E5E7EB]">
              {threshold.toFixed(2)}%
            </p>
          </div>

          <div className="rounded-lg border border-[#303940] bg-[#111619] p-4">
            <p className="text-xs text-[#9CA3AF]">Predicted Label</p>
            <p className="mt-2 text-xl font-semibold text-[#E5E7EB]">
              {result.predicted_label}
            </p>
            <p className="mt-1 text-xs text-[#687580]">
              {delayed ? "Late delivery" : "On-time delivery"}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-[#303940] bg-[#111619] p-4">
          <div className="flex items-center gap-2 text-[#9CA3AF]">
            <ShieldCheck size={16} />
            <span className="text-xs uppercase tracking-wider">
              Prediction Model
            </span>
          </div>

          <p className="mt-2 break-all text-sm font-medium text-[#E5E7EB]">
            {result.model}
          </p>
        </div>

        <p className="text-xs leading-relaxed text-[#687580]">
          This is a machine learning prediction based on the submitted order
          information. It represents an estimated probability, not a guaranteed
          delivery outcome.
        </p>
      </div>
    </section>
  );
}

export default function Predictions() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "number" ||
        name === "order_month" ||
        name === "order_day_of_week"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        ...form,
        scheduled_days: Number(form.scheduled_days),
        item_count: Number(form.item_count),
        total_quantity: Number(form.total_quantity),
        average_discount: Number(form.average_discount),
        maximum_discount: Number(form.maximum_discount),
        average_product_price: Number(form.average_product_price),
        total_order_value: Number(form.total_order_value),
        order_month: Number(form.order_month),
        order_day_of_week: Number(form.order_day_of_week),
      };

      const response = await api.post(
        "/predictions/shipment-delay",
        payload
      );

      const prediction = response.data?.data;

      if (!response.data?.success || !prediction) {
        throw new Error("The prediction service returned an invalid response.");
      }

      setResult(prediction);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : err.message || "Unable to generate shipment prediction."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setResult(null);
    setError("");
  };

  return (
    <div className="min-h-full space-y-6 bg-[#0D0F11] p-4 text-[#E5E7EB] sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#36B6A5]" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#36B6A5]">
              Predictive Intelligence
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Shipment Delay Prediction
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF]">
            Evaluate shipment information using the trained machine learning
            model to estimate delivery delay probability and operational risk.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-lg border border-[#303940] bg-[#191E23] px-3 py-2">
          <Activity size={16} className="text-[#36B6A5]" />
          <span className="text-xs font-medium text-[#C5CDD2]">
            ML Prediction Engine
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#303940] bg-[#191E23] p-4">
          <div className="flex items-center gap-2 text-[#9CA3AF]">
            <Clock3 size={17} />
            <span className="text-xs">Prediction Type</span>
          </div>
          <p className="mt-3 font-semibold">Binary Classification</p>
        </div>

        <div className="rounded-xl border border-[#303940] bg-[#191E23] p-4">
          <div className="flex items-center gap-2 text-[#9CA3AF]">
            <ShieldCheck size={17} />
            <span className="text-xs">Classification Threshold</span>
          </div>
          <p className="mt-3 font-semibold">Model Configured</p>
        </div>

        <div className="rounded-xl border border-[#303940] bg-[#191E23] p-4">
          <div className="flex items-center gap-2 text-[#9CA3AF]">
            <Package size={17} />
            <span className="text-xs">Required Input Features</span>
          </div>
          <p className="mt-3 font-semibold">15 Features</p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_380px]">
        <form onSubmit={handleSubmit} className="space-y-5">
          {inputGroups.map((group) => (
            <Section
              key={group.title}
              group={group}
              form={form}
              onChange={handleChange}
            />
          ))}

          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-[#E05D5D]/30 bg-[#E05D5D]/10 p-4">
              <XCircle
                size={19}
                className="mt-0.5 shrink-0 text-[#E05D5D]"
              />
              <div>
                <p className="text-sm font-semibold text-[#E05D5D]">
                  Prediction Failed
                </p>
                <p className="mt-1 text-sm text-[#C5CDD2]">{error}</p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#303940] bg-[#191E23] p-4">
            <div>
              <p className="text-sm font-medium">Ready to evaluate?</p>
              <p className="mt-1 text-xs text-[#687580]">
                Submit all 15 features to the prediction API.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-[#303940] px-4 py-2.5 text-sm text-[#C5CDD2] transition hover:bg-[#20272D] disabled:opacity-50"
              >
                <RotateCcw size={15} />
                Reset
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-[#36B6A5] px-5 py-2.5 text-sm font-semibold text-[#071310] transition hover:bg-[#48C9B7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#071310]/30 border-t-[#071310]" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Generate Prediction
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-4 xl:sticky xl:top-5">
          {result ? (
            <PredictionResult result={result} />
          ) : (
            <div className="rounded-xl border border-dashed border-[#46535C] bg-[#191E23]/60 p-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#36B6A5]/10">
                <Activity size={26} className="text-[#36B6A5]" />
              </div>

              <h3 className="mt-4 text-center font-semibold text-[#E5E7EB]">
                Awaiting Prediction
              </h3>

              <p className="mt-2 text-center text-sm leading-relaxed text-[#9CA3AF]">
                Enter the shipment and order information, then generate a
                prediction. The model output will appear here.
              </p>

              <div className="mt-5 space-y-3 border-t border-[#303940] pt-5">
                {[
                  "Delay probability",
                  "Predicted delivery status",
                  "Risk classification",
                  "Model threshold",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-sm text-[#687580]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#46535C]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#303940] bg-[#191E23] p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#36B6A5]" />
              <h3 className="text-sm font-semibold">Model Information</h3>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">
              The prediction service uses the saved classification model and
              its validation-selected decision threshold. All input features
              must match the model's training feature definitions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
