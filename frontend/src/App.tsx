import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { theme } from "./theme";
import DashboardSelector from "./features/dashboard/DashboardSelector";
import DashboardLayout from "./components/layout/DashboardLayout";
import CashierDashboard from "./features/dashboard/cashier/CashierDashboard";
import KitchenDashboard from "./features/dashboard/kitchen/KitchenDashboard";
import Placeholder from "./components/common/Placeholder";
import ProductsPage from "./features/products/ProductsPage";
import CategoriesPage from "./features/categories/CategoriesPage";
import OffersPage from "./features/offers/OffersPage";
import NewOrderPage from "./features/orders/NewOrderPage";
import OrderHistoryPage from "./features/orders/OrderHistoryPage";
import TrackingPage from "./features/tracking/TrackingPage";
export type Dashboard = "cashier" | "kitchen";
export default function App() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(
    () => localStorage.getItem("cafepos-dashboard") as Dashboard | null,
  );
  const navigate = useNavigate();
  useEffect(() => {
    if (
      !dashboard &&
      location.pathname != "/select-dashboard" &&
      !location.pathname.startsWith("/track/")
    )
      navigate("/select-dashboard", { replace: true });
  }, [dashboard, navigate]);
  const select = (d: Dashboard) => {
    localStorage.setItem("cafepos-dashboard", d);
    setDashboard(d);
    navigate(`/${d}/dashboard`);
  };
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={dashboard ? `/${dashboard}/dashboard` : "/select-dashboard"}
              replace
            />
          }
        />
        <Route path="/track/:trackingToken" element={<TrackingPage />} />
        <Route
          path="/select-dashboard"
          element={<DashboardSelector selected={dashboard} onSelect={select} />}
        />
        <Route
          path="/:dashboard/*"
          element={
            <DashboardLayout
              dashboard={dashboard || "cashier"}
              onSelect={select}
            />
          }
        >
          <Route
            path="dashboard"
            element={<DashboardSwitch dashboard={dashboard} />}
          />
          <Route
            path="orders"
            element={
              dashboard === "kitchen" ? (
                <KitchenDashboard statusFilter="CONFIRMED" />
              ) : (
                <NewOrderPage />
              )
            }
          />
          <Route
            path="preparing"
            element={<KitchenDashboard statusFilter="PREPARING" />}
          />
          <Route
            path="ready"
            element={<KitchenDashboard statusFilter="READY" />}
          />
          <Route path="history" element={<OrderHistoryPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="offers" element={<OffersPage />} />
          <Route path="*" element={<Placeholder />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}
function DashboardSwitch({ dashboard }: { dashboard: Dashboard | null }) {
  return dashboard === "kitchen" ? <KitchenDashboard /> : <CashierDashboard />;
}
