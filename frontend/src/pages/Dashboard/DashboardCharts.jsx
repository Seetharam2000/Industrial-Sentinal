
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = {
  teal: "#36B6A5",
  green: "#36B6A5",
  amber: "#E5A33A",
  red: "#E05D5D",
  muted: "#687580",
};

const STATUS_COLORS = {
  pending: COLORS.amber,
  in_transit: COLORS.teal,
  delayed: COLORS.red,
  delivered: COLORS.green,
  cancelled: COLORS.muted,
};

function DashboardCharts({
  shipments = [],
  riskSuppliers = [],
  navigate,
}) {
  const riskCounts = {
    Low: riskSuppliers.filter(
      (supplier) => supplier.risk_category === "Low"
    ).length,

    Medium: riskSuppliers.filter(
      (supplier) => supplier.risk_category === "Medium"
    ).length,

    High: riskSuppliers.filter(
      (supplier) =>
        ["High", "Critical"].includes(supplier.risk_category)
    ).length,
  };

  const riskTotal = riskSuppliers.length;

  const riskDistribution = [
    { name: "Low Risk", value: riskCounts.Low, color: COLORS.green },
    { name: "Medium Risk", value: riskCounts.Medium, color: COLORS.amber },
    { name: "High / Critical", value: riskCounts.High, color: COLORS.red },
  ];

  const shipmentStatuses = [
    { name: "Pending", key: "pending" },
    { name: "In Transit", key: "in_transit" },
    { name: "Delayed", key: "delayed" },
    { name: "Delivered", key: "delivered" },
    { name: "Cancelled", key: "cancelled" },
  ].map((status) => ({
    ...status,
    value: shipments.filter(
      (shipment) => shipment.status?.toLowerCase() === status.key
    ).length,
    color: STATUS_COLORS[status.key],
  }));

  return (
    <section>
      <div className="mb-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#36B6A5]">
          Analytics
        </p>
        <h2 className="mt-1 text-lg font-bold text-white">
          Operational Intelligence
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-8 border-y border-[#303940] py-6 xl:grid-cols-5">

        {/* SHIPMENT STATUS */}

        <div className="xl:col-span-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">
                Shipment Operations
              </h3>
              <p className="mt-1 text-xs text-[#89959E]">
                Distribution across current shipment statuses
              </p>
            </div>
          </div>

          <div className="mt-5 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={shipmentStatuses}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#303940"
                  strokeDasharray="3 5"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  stroke="#687580"
                  tick={{ fill: "#89959E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={85}
                  stroke="#687580"
                  tick={{ fill: "#C5CDD3", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  cursor={{ fill: "#FFFFFF", opacity: 0.035 }}
                  contentStyle={{
                    backgroundColor: "#20272D",
                    border: "1px solid #46535C",
                    borderRadius: "8px",
                    color: "#E5E7EB",
                    fontSize: "12px",
                  }}
                  formatter={(value) => [value, "Shipments"]}
                />

                <Bar
                  dataKey="value"
                  radius={[0, 5, 5, 0]}
                  barSize={19}
                >
                  {shipmentStatuses.map((item) => (
                    <Cell key={item.key} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#303940] pt-4">
            {shipmentStatuses.map((item) => (
              <div key={item.key} className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[10px] text-[#89959E]">
                  {item.name}
                </span>
                <span className="text-[10px] font-bold text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* SUPPLIER RISK */}

        <div className="border-t border-[#303940] pt-6 xl:col-span-2 xl:border-l xl:border-t-0 xl:pl-7 xl:pt-0">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">
                Supplier Risk Intelligence
              </h3>
              <p className="mt-1 text-xs text-[#89959E]">
                Backend-generated supplier risk categories
              </p>
            </div>
          </div>

          <div className="relative mt-3 h-[210px]">
            {riskTotal > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={59}
                      outerRadius={86}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {riskDistribution.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#20272D",
                        border: "1px solid #46535C",
                        borderRadius: "8px",
                        color: "#E5E7EB",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {riskTotal}
                  </span>
                  <span className="mt-1 text-[9px] font-semibold tracking-widest text-[#89959E]">
                    SUPPLIERS
                  </span>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#89959E]">
                No supplier risk data available
              </div>
            )}
          </div>

          <div className="mt-2 space-y-3">
            {riskDistribution.map((risk) => (
              <div
                key={risk.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: risk.color }}
                  />
                  <span className="text-xs text-[#C5CDD3]">
                    {risk.name}
                  </span>
                </div>

                <span className="text-xs font-bold text-white">
                  {risk.value}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate("/risk-intelligence")}
            className="mt-5 text-xs font-semibold text-[#48C9B7] transition hover:text-white"
          >
            Explore Risk Intelligence →
          </button>
        </div>
      </div>
    </section>
  );
}

export default DashboardCharts;
