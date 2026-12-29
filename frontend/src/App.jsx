
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

// Lazy-loaded pages
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const Shipments = lazy(() => import("./pages/Shipments/Shipments"));
const ShipmentEvents = lazy(() => import("./pages/Shipments/ShipmentEvents"));
const Suppliers = lazy(() => import("./pages/Suppliers/Suppliers"));
const Products = lazy(() => import("./pages/Products/Products"));
const RiskIntelligence = lazy(
  () => import("./pages/RiskIntelligence/RiskIntelligence")
);
const Alerts = lazy(() => import("./pages/Alerts/Alerts"));
const Predictions = lazy(() => import("./pages/Predictions/Predictions"));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#303940] border-t-[#36B6A5]" />
        <p className="text-sm text-[#9CA3AF]">Loading module...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/shipments" element={<Shipments />} />
            <Route path="/shipment-events" element={<ShipmentEvents />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/products" element={<Products />} />
            <Route path="/risk-intelligence" element={<RiskIntelligence />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/predictions" element={<Predictions />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
