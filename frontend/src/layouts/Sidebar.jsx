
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
  X,
  BrainCircuit,
  PanelLeftClose,
} from "lucide-react";

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      { name: "Dashboard", path: "/", icon: LayoutDashboard },
    ],
  },
  {
    title: "OPERATIONS",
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
      {
        name: "Shipment Predictions",
        path: "/predictions",
        icon: BrainCircuit,
      },
      {
        name: "Risk Intelligence",
        path: "/risk-intelligence",
        icon: ShieldCheck,
      },
      { name: "Alerts", path: "/alerts", icon: Bell },
    ],
  },
];

function Sidebar({
  mobileOpen = false,
  onClose = () => {},
  onToggle = () => {},
  collapsed = false,
}) {
  return (
    <>
      {/* MOBILE BACKDROP */}
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] shrink-0 flex-col border-r border-[#303940] bg-[#090B0D] text-slate-200 transition-transform duration-300 md:sticky md:top-0 md:h-screen ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          collapsed ? "md:-translate-x-full" : "md:translate-x-0"
        }`}
      >
        {/* BRAND */}
        <div className="flex h-[88px] items-center justify-between border-b border-[#303940] px-6">
          <div>
            <h1 className="text-[20px] font-extrabold tracking-[0.12em] text-white">
              FORGE<span className="text-[#36B6A5]">IQ</span>
            </h1>

            <p className="mt-1 text-[9px] font-semibold tracking-[0.17em] text-slate-500">
              INDUSTRIAL INTELLIGENCE
            </p>
          </div>

          <div className="flex items-center gap-1">
            {/* DESKTOP COLLAPSE */}
            <button
              onClick={onToggle}
              aria-label="Hide sidebar"
              title="Hide sidebar"
              className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-[#20272D] hover:text-[#36B6A5] md:block"
            >
              <PanelLeftClose size={18} />
            </button>

            {/* MOBILE CLOSE */}
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-[#20272D] hover:text-white md:hidden"
              aria-label="Close sidebar"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-3 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-[#687580]">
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
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-lg border px-3 py-3 text-[13px] transition-all duration-200 ${
                          isActive
                            ? "border-[#36B6A5]/15 bg-[#36B6A5]/[0.09] font-semibold text-[#58C8B8]"
                            : "border-transparent text-slate-400 hover:bg-[#191E23] hover:text-slate-100"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#36B6A5]" />
                          )}

                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.2 : 1.8}
                            className={
                              isActive
                                ? "text-[#36B6A5]"
                                : "text-slate-500 transition group-hover:text-slate-300"
                            }
                          />

                          <span>{item.name}</span>

                          {isActive && (
                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#36B6A5]" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* SYSTEM STATUS */}
        <div className="border-t border-[#303940] p-4">
          <div className="rounded-xl border border-[#303940] bg-[#14181C] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-[0.15em] text-slate-500">
                SYSTEM STATUS
              </span>

              <span className="h-2 w-2 rounded-full bg-[#36B6A5]" />
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Activity size={16} className="text-[#36B6A5]" />
              System Online
            </div>

            <div className="mt-3 border-t border-[#303940] pt-3">
              <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400">
                FORGEIQ
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                Industrial Intelligence Platform
              </p>

              <p className="mt-1 text-[9px] text-slate-600">
                VERSION 1.0.0
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
