
import {
  Truck,
  Users,
  Clock3,
  Bell,
  TrendingUp,
  TrendingDown,
  Activity,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

const stats = [
  {
    title: "Total Shipments",
    value: "1,284",
    change: "+12.5%",
    icon: Truck,
    color: "blue",
  },
  {
    title: "Active Suppliers",
    value: "86",
    change: "+4.2%",
    icon: Users,
    color: "purple",
  },
  {
    title: "Delayed Shipments",
    value: "24",
    change: "-8.1%",
    icon: Clock3,
    color: "orange",
  },
  {
    title: "Open Alerts",
    value: "12",
    change: "3 critical",
    icon: Bell,
    color: "red",
  },
];

const recentShipments = [
  {
    id: "SHIP002",
    route: "Chennai → Bangalore",
    supplier: "ABC Logistics",
    status: "Delayed",
    risk: "High",
  },
  {
    id: "SHIP003",
    route: "Mumbai → Hyderabad",
    supplier: "Global Supplies",
    status: "In Transit",
    risk: "Low",
  },
  {
    id: "SHIP004",
    route: "Delhi → Chennai",
    supplier: "Prime Industries",
    status: "Pending",
    risk: "Medium",
  },
];

function Dashboard() {
  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Supply Chain Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here's what's happening across your supply chain today.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>
                <div className={`rounded-lg p-2 ${
                  stat.color === "blue" ? "bg-blue-50 text-blue-600" :
                  stat.color === "purple" ? "bg-purple-50 text-purple-600" :
                  stat.color === "orange" ? "bg-orange-50 text-orange-600" :
                  "bg-red-50 text-red-600"
                }`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                {stat.change} from last month
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h3 className="font-bold text-slate-900">Shipment Activity</h3>
          <p className="mt-1 text-sm text-slate-500">
            Supply chain performance overview
          </p>

          <div className="mt-6 flex h-64 items-center justify-center rounded-lg bg-slate-50">
            <div className="text-center">
              <Activity size={36} className="mx-auto text-blue-500" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                Shipment analytics
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Chart integration coming next
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-bold text-slate-900">Risk Overview</h3>
          <p className="mt-1 text-sm text-slate-500">
            Current supply chain risk distribution
          </p>

          <div className="mt-8 space-y-6">
            {[
              { name: "Low Risk", value: 65, color: "bg-green-500" },
              { name: "Medium Risk", value: 25, color: "bg-yellow-500" },
              { name: "High Risk", value: 10, color: "bg-red-500" },
            ].map((risk) => (
              <div key={risk.name}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">{risk.name}</span>
                  <span className="font-semibold">{risk.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${risk.color}`}
                    style={{ width: `${risk.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-lg bg-blue-50 p-4">
            <div className="flex gap-2 text-blue-700">
              <ShieldCheck size={18} />
              <span className="text-sm font-semibold">
                Risk monitoring active
              </span>
            </div>
            <p className="mt-2 text-xs text-blue-600">
              Risk intelligence engine is ready.
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h3 className="font-bold text-slate-900">Recent Shipments</h3>
          <p className="mt-1 text-sm text-slate-500">
            Latest shipment activity
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Shipment ID</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Risk</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentShipments.map((shipment) => (
                <tr key={shipment.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold">
                    {shipment.id}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {shipment.route}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {shipment.supplier}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      shipment.status === "Delayed"
                        ? "bg-red-50 text-red-600"
                        : shipment.status === "In Transit"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-yellow-50 text-yellow-700"
                    }`}>
                      {shipment.status}
                    </span>
                  </td>
                  <td className={`px-6 py-4 font-semibold ${
                    shipment.risk === "High"
                      ? "text-red-600"
                      : shipment.risk === "Medium"
                      ? "text-yellow-600"
                      : "text-green-600"
                  }`}>
                    {shipment.risk}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="rounded-xl border border-orange-200 bg-orange-50 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-1 text-orange-600" />
          <div>
            <h3 className="font-semibold text-orange-900">
              Dashboard prototype
            </h3>
            <p className="mt-1 text-sm text-orange-800">
              The displayed figures are illustrative placeholders. Backend
              integration will replace them with live database values.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
