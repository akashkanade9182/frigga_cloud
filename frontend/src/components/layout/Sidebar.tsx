import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import DashboardRounded from "@mui/icons-material/DashboardRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import RestaurantMenuRounded from "@mui/icons-material/RestaurantMenuRounded";
import CategoryRounded from "@mui/icons-material/CategoryRounded";
import LocalOfferRounded from "@mui/icons-material/LocalOfferRounded";
import type { Dashboard } from "../../App";
import { useLocation, useNavigate } from "react-router-dom";
export default function Sidebar({
  dashboard,
  onNavigate,
}: {
  dashboard: Dashboard;
  onNavigate: () => void;
}) {
  const loc = useLocation(),
    nav = useNavigate();
  const cash = [
    ["Overview", "dashboard", DashboardRounded],
    ["New Order", "orders", ReceiptLongRounded],
    ["Order History", "history", ReceiptLongRounded],
    ["Products", "products", RestaurantMenuRounded],
    ["Categories", "categories", CategoryRounded],
    ["Offers", "offers", LocalOfferRounded],
  ] as const;
  const kitchen = [
    ["Kitchen Overview", "dashboard", DashboardRounded],
    ["Incoming Orders", "orders", ReceiptLongRounded],
    ["Preparing Orders", "preparing", RestaurantMenuRounded],
    ["Ready Orders", "ready", RestaurantMenuRounded],
    ["Order History", "history", ReceiptLongRounded],
  ] as const;
  const items = dashboard === "cashier" ? cash : kitchen;
  return (
    <Box sx={{ p: 2, color: "white", height: "100%", bgcolor: "#111e35" }}>
      <Typography variant="overline" sx={{ px: 1, color: "#92a0b7" }}>
        WORKSPACE
      </Typography>
      <List>
        {items.map(([label, path, Icon]) => {
          const active = loc.pathname.endsWith("/" + path);
          return (
            <ListItemButton
              key={path}
              selected={active}
              onClick={() => {
                nav(`/${dashboard}/${path}`);
                onNavigate();
              }}
              sx={{
                my: 0.4,
                borderRadius: 2,
                color: active ? "white" : "#bec8d7",
                "&.Mui-selected": { bgcolor: "#263650" },
                "&.Mui-selected:hover": { bgcolor: "#263650" },
              }}
            >
              <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
                <Icon />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}
