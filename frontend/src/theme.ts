import { createTheme } from "@mui/material/styles";
export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#f28b36" },
    secondary: { main: "#17243d" },
    success: { main: "#2f9b70" },
    background: { default: "#f5f7fa", paper: "#ffffff" },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
    h4: { fontWeight: 750, letterSpacing: "-.04em" },
    h5: { fontWeight: 700, letterSpacing: "-.03em" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, textTransform: "none", fontWeight: 650 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: "0 8px 30px rgba(25,40,65,.055)",
          border: "1px solid #edf0f4",
        },
      },
    },
  },
});
