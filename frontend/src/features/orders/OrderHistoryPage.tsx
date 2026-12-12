import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { ChipProps } from "@mui/material";
import { ordersApi } from "../../services/orders";
import { socket } from "../../services/socket";
import type { Order, OrderStatus } from "../../types/order";
import { errorMessage } from "../../utils/errors";
import { formatCurrency } from "../../utils/currency";
function orderStatusColor(status: string): ChipProps["color"] {
  switch (status) {
    case "CONFIRMED":
      return "info";
    case "PREPARING":
      return "warning";
    case "READY":
    case "DELIVERED":
      return "success";
    case "CANCELLED":
      return "error";
    default:
      return "default";
  }
}
const statuses: OrderStatus[] = [
  "CONFIRMED",
  "PREPARING",
  "READY",
  "DELIVERED",
  "COMPLETED",
  "CANCELLED",
];
export default function OrderHistoryPage() {
  const [rows, setRows] = useState<Order[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [selected, setSelected] = useState<Order | null>(null);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await ordersApi.list({
        search: search || undefined,
        status: status ? (status as OrderStatus) : undefined,
        page,
        limit: 10,
      });
      setRows(data.items);
      setPages(Math.max(data.pagination.pages, 1));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    const handler = (updated: Order) =>
      setRows((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
    socket.on("order:status:updated", handler);
    socket.connect();
    return () => {
      socket.off("order:status:updated", handler);
      socket.disconnect();
    };
  }, []);
  return (
    <>
      <Typography variant="h4">Order history</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Review cashier orders and payment records.
      </Typography>
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={<Button onClick={() => void load()}>Retry</Button>}
        >
          {error}
        </Alert>
      )}
      <Card>
        <CardContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <TextField
              size="small"
              label="Search bill ID / token, customer or mobile"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <FormControl size="small" sx={{ minWidth: 190 }}>
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="">All statuses</MenuItem>
                {statuses.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          {loading ? (
            <div className="state-box">
              <CircularProgress />
            </div>
          ) : rows.length === 0 ? (
            <div className="state-box">
              <Typography color="text.secondary">No orders found.</Typography>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>TOKEN</th>
                    <th>CUSTOMER</th>
                    <th>DATE</th>
                    <th>TOTAL</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((o) => (
                    <tr key={o._id}>
                      <td>
                        <b>{o.tokenNumber}</b>
                      </td>
                      <td>{o.customerName}</td>
                      <td>{new Date(o.createdAt).toLocaleString()}</td>
                      <td>{formatCurrency(Number(o.totalAmount))}</td>
                      <td>{o.paymentMethod}</td>
                      <td>
                        <Chip
                          size="small"
                          label={o.status}
                          color={orderStatusColor(o.status)}
                        />
                      </td>
                      <td>
                        <Button size="small" onClick={() => setSelected(o)}>
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Stack alignItems="center" sx={{ pt: 2 }}>
                <Pagination
                  count={pages}
                  page={page}
                  onChange={(_, n) => setPage(n)}
                />
              </Stack>
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Order {selected?.tokenNumber}</DialogTitle>
        <DialogContent>
          {selected && (
            <Stack spacing={1} sx={{ py: 1 }}>
              <Typography>
                {selected.customerName} · {selected.customerMobile}
              </Typography>
              <Typography>
                Status: {selected.status} · Payment: {selected.paymentMethod} (
                {selected.paymentStatus})
              </Typography>
              {selected.items.map((i, index) => (
                <Stack
                  key={`${i.productId}-${index}`}
                  direction="row"
                  justifyContent="space-between"
                >
                  <Typography>
                    {i.productName} × {i.quantity}
                  </Typography>
                  <Typography>{formatCurrency(Number(i.subtotal))}</Typography>
                </Stack>
              ))}
              <hr />
              <Typography>
                Subtotal {formatCurrency(Number(selected.subtotal))}
              </Typography>
              <Typography>
                Discount −{formatCurrency(Number(selected.discountAmount))}{" "}
                {selected.appliedOfferName || ""}
              </Typography>
              <Typography fontWeight={750}>
                Total {formatCurrency(Number(selected.totalAmount))}
              </Typography>
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
