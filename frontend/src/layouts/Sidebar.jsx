
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Truck,
  Users,
  Package,
  ShieldCheck,
  Bell,
  Activity,
  MapPin,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", path: "/", icon: LayoutDashboard },
    ],
  },
  {
    title: "SUPPLY CHAIN",
    items: [
      { name: "Shipments", path: "/shipments", icon: Truck },
      { name: "Shipment Events", path: "/shipment-events", icon: MapPin },
      { name: "Suppliers", path: "/suppliers", icon: Users },
      { name: "Products", path: "/products", icon: Package },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      { name: "Risk Intelligence", path: "/risk-intelligence", icon: ShieldCheck },
      { name: "Alerts", path: "/alerts", icon: Bell },
    ],
  },
];

function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-[#101827] text-white">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
          <Activity size={22} />
        </div>

        <div>
          <h1 className="text-base font-bold tracking-wide">
            Industrial Sentinel
          </h1>
          <p className="text-[10px] tracking-widest text-slate-400">
            SUPPLY CHAIN INTELLIGENCE
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-7 px-3 py-7">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                        isActive
                          ? "bg-blue-600 font-semibold text-white shadow-lg shadow-blue-950/30"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`
                    }
                  >
                    <Icon size={18} />
                    {item.name}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-lg bg-white/5 p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            <span className="text-xs font-medium text-slate-300">
              System Online
            </span>
          </div>

          <p className="mt-2 text-[10px] text-slate-500">
            Industrial Sentinel v1.0
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
