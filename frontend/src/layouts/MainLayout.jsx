
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PanelLeftOpen } from "lucide-react";

import Sidebar from "./Sidebar";
import Header from "./Header";

const pageDetails = {
  "/": {
    title: "Dashboard Overview",
    description:
      "Monitor industrial operations, supply chain performance and emerging risks.",
  },
  "/shipments": {
    title: "Shipment Management",
    description: "Track shipments and monitor delivery performance.",
  },
  "/shipment-events": {
    title: "Shipment Event Tracking",
    description: "Monitor shipment movements and tracking events.",
  },
  "/suppliers": {
    title: "Supplier Management",
    description: "Monitor supplier performance and reliability.",
  },
  "/products": {
    title: "Product Management",
    description: "Manage products, inventory and supplier relationships.",
  },
  "/risk-intelligence": {
    title: "Risk Intelligence",
    description: "Monitor supply chain risks, predictions and exposure.",
  },
  "/alerts": {
    title: "Alert Management",
    description: "Review, acknowledge and resolve operational alerts.",
  },
  "/predictions": {
    title: "Shipment Predictions",
    description: "Predict shipment delays using machine learning.",
  },
};

function MainLayout() {
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem("forgeiq-sidebar-collapsed") === "true";
  });

  useEffect(() => {
    localStorage.setItem(
      "forgeiq-sidebar-collapsed",
      String(sidebarCollapsed)
    );
  }, [sidebarCollapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const currentPage = pageDetails[location.pathname] || {
    title: "FORGEIQ",
    description: "Industrial Intelligence. Predictive Control.",
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((previous) => !previous);
  };

  return (
    <div className="flex min-h-screen bg-[#0D0F11] text-[#E5E7EB]">
      <div
        className={`shrink-0 overflow-hidden transition-all duration-300 ${
          sidebarCollapsed ? "w-0" : "w-0 md:w-[260px]"
        }`}
      >
        <Sidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onToggle={toggleSidebar}
          collapsed={sidebarCollapsed}
        />
      </div>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-[#0D0F11]">
        {sidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            aria-label="Show sidebar"
            title="Show sidebar"
            className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-lg border border-[#303940] bg-[#14181C] text-[#36B6A5] shadow-lg transition hover:border-[#36B6A5]/50 hover:bg-[#20272D]"
          >
            <PanelLeftOpen size={19} />
          </button>
        )}

        <Header
          title={currentPage.title}
          description={currentPage.description}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="page-content min-w-0 flex-1 bg-[#0D0F11] p-4 sm:p-5 md:p-7">
          <Outlet />
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#303940] bg-[#090B0D] px-5 py-3 text-[10px] text-[#687580] md:px-7">
          <span>
            © 2026 FORGEIQ. Industrial Intelligence Platform.
          </span>

          <span className="font-semibold tracking-[0.15em] text-[#9CA3AF]">
            INDUSTRIAL CONTROL TOWER · V1.0.0
          </span>
        </footer>
      </div>
    </div>
  );
}

export default MainLayout;
