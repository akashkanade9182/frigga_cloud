import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import PointOfSaleRounded from "@mui/icons-material/PointOfSaleRounded";
import RestaurantRounded from "@mui/icons-material/RestaurantRounded";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import type { Dashboard } from "../../App";
export default function DashboardSelector({
  selected,
  onSelect,
}: {
  selected: Dashboard | null;
  onSelect: (d: Dashboard) => void;
}) {
  return (
    <Box className="selector-page">
      <div className="selector-wrap">
        <Chip
          label="SMART CAFE OPERATIONS"
          color="primary"
          variant="outlined"
        />
        <Typography variant="h3" sx={{ fontWeight: 800, mt: 2 }}>
          Good service starts here.
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 5 }}>
          Choose the workspace you want to open.
        </Typography>
        <div className="choice-grid">
          {(
            [
              {
                id: "cashier",
                title: "Cashier dashboard",
                desc: "Manage customer orders, POS billing, products, categories, offers and sales.",
                Icon: PointOfSaleRounded,
                tag: "FRONT OF HOUSE",
              },
              {
                id: "kitchen",
                title: "Kitchen dashboard",
                desc: "Track incoming orders, prepare items and keep the service line moving.",
                Icon: RestaurantRounded,
                tag: "KITCHEN DISPLAY",
              },
            ] as const
          ).map(({ id, title, desc, Icon, tag }) => (
            <Card className="choice-card" key={id}>
              <CardContent sx={{ p: 3.5 }}>
                <Stack direction="row" justifyContent="space-between">
                  <div className="icon-tile">
                    <Icon />
                  </div>
                  {selected === id && (
                    <Chip label="Last used" size="small" color="success" />
                  )}
                </Stack>
                <Typography
                  variant="overline"
                  color="primary"
                  sx={{ display: "block", mt: 3 }}
                >
                  {tag}
                </Typography>
                <Typography variant="h5" sx={{ mt: 0.5 }}>
                  {title}
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ minHeight: 52, mt: 1 }}
                >
                  {desc}
                </Typography>
                <Button
                  variant="contained"
                  endIcon={<ArrowForwardRounded />}
                  sx={{ mt: 3 }}
                  onClick={() => onSelect(id)}
                >
                  Open dashboard
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Box>
  );
}
