import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  Toolbar,
  Typography,
  useMediaQuery,
} from "@mui/material";
import MenuRounded from "@mui/icons-material/MenuRounded";
import NotificationsNoneRounded from "@mui/icons-material/NotificationsNoneRounded";
import LocalCafeRounded from "@mui/icons-material/LocalCafeRounded";
import Sidebar from "./Sidebar";
import type { Dashboard } from "../../App";
const width = 248;
export default function DashboardLayout({
  dashboard,
  onSelect,
}: {
  dashboard: Dashboard;
  onSelect: (d: Dashboard) => void;
}) {
  const [open, setOpen] = useState(false);
  const mobile = useMediaQuery("(max-width:800px)");
  const nav = useNavigate();
  const title =
    dashboard === "cashier" ? "Cashier workspace" : "Kitchen workspace";
  const side = (
    <Sidebar dashboard={dashboard} onNavigate={() => setOpen(false)} />
  );
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar
        position="fixed"
        elevation={0}
        color="inherit"
        sx={{ borderBottom: "1px solid #e9edf2" }}
      >
        <Toolbar sx={{ gap: 1.5 }}>
          {mobile && (
            <IconButton onClick={() => setOpen(true)}>
              <MenuRounded />
            </IconButton>
          )}
          <LocalCafeRounded color="primary" />
          <Typography fontWeight={800}>CafePOS</Typography>
          <Typography
            color="text.secondary"
            sx={{ ml: 2, display: { xs: "none", sm: "block" } }}
          >
            / {title}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Select
            size="small"
            value={dashboard}
            onChange={(e) => onSelect(e.target.value as Dashboard)}
            aria-label="Switch dashboard"
          >
            <MenuItem value="cashier">Cashier</MenuItem>
            <MenuItem value="kitchen">Kitchen</MenuItem>
          </Select>
          <IconButton aria-label="Notifications">
            <NotificationsNoneRounded />
          </IconButton>
        </Toolbar>
      </AppBar>
      {mobile ? (
        <Drawer open={open} onClose={() => setOpen(false)}>
          {side}
        </Drawer>
      ) : (
        <Box component="aside" sx={{ width, flexShrink: 0 }}>
          <Box
            sx={{
              width,
              position: "fixed",
              top: 64,
              bottom: 0,
              bgcolor: "#111e35",
            }}
          >
            {side}
          </Box>
        </Box>
      )}
      <Box
        component="main"
        sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, mt: "64px", minWidth: 0 }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
