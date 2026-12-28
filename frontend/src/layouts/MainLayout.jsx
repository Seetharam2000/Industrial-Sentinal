
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

const pageDetails = {
  "/": {
    title: "Dashboard Overview",
    description: "Monitor your supply chain operations and performance.",
  },
  "/shipments": {
    title: "Shipment Management",
    description: "Track shipments and monitor delivery performance.",
  },
  "/suppliers": {
    title: "Supplier Management",
    description: "Monitor supplier performance and reliability.",
  },
  "/products": {
    title: "Product Management",
    description: "Manage products and supplier relationships.",
  },
  "/risk-intelligence": {
    title: "Risk Intelligence",
    description: "Monitor supply chain risks and predictions.",
  },
  "/alerts": {
    title: "Alert Management",
    description: "Review, acknowledge and resolve risk alerts.",
  },
};

function MainLayout() {
  const location = useLocation();

  const currentPage = pageDetails[location.pathname] || {
    title: "Industrial Sentinel",
    description: "Supply Chain Intelligence Platform",
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Header
          title={currentPage.title}
          description={currentPage.description}
        />

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
