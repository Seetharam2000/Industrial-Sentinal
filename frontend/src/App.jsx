
import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import ShipmentEvents from "./pages/Shipments/ShipmentEvents";

import Dashboard from "./pages/Dashboard/Dashboard";
import Shipments from "./pages/Shipments/Shipments";
import Suppliers from "./pages/Suppliers/Suppliers";
import Products from "./pages/Products/Products";
import RiskIntelligence from "./pages/RiskIntelligence/RiskIntelligence";
import Alerts from "./pages/Alerts/Alerts";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/shipments" element={<Shipments />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/products" element={<Products />} />
          <Route path="/risk-intelligence" element={<RiskIntelligence />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/shipment-events" element={<ShipmentEvents />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
