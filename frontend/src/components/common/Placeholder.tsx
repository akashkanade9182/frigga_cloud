import { Card, CardContent, Chip, Typography } from "@mui/material";
import { useLocation } from "react-router-dom";
export default function Placeholder() {
  const path = useLocation().pathname;
  const title =
    path.split("/").filter(Boolean).pop()?.replace(/-/g, " ") || "Module";
  return (
    <Card sx={{ maxWidth: 680, mx: "auto", mt: 5 }}>
      <CardContent sx={{ p: 4 }}>
        <Chip label="COMING SOON" variant="outlined" color="primary" />
        <Typography variant="h4" sx={{ mt: 2, textTransform: "capitalize" }}>
          {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          This workspace is ready for the {title} module. It will connect to
          CafePOS services when that feature is implemented.
        </Typography>
      </CardContent>
    </Card>
  );
}
