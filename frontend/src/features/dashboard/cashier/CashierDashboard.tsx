import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import type { ChipProps } from "@mui/material";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import TrendingUpRounded from "@mui/icons-material/TrendingUpRounded";
import { useNavigate } from "react-router-dom";
import { ordersApi } from "../../../services/orders";
import { socket } from "../../../services/socket";
import type { OrderOverview } from "../../../types/order";
import { errorMessage } from "../../../utils/errors";
import { formatCurrency } from "../../../utils/currency";
import OrderLookup from "../../../components/common/OrderLookup";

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

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

export default function CashierDashboard() {
  const [data, setData] = useState<OrderOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const range = todayRange();
      setData(await ordersApi.overview(range.start, range.end));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const refresh = () => void load();
    socket.on("order:created", refresh);
    socket.on("order:status:updated", refresh);
    socket.on("connect", refresh);
    socket.connect();
    return () => {
      socket.off("order:created", refresh);
      socket.off("order:status:updated", refresh);
      socket.off("connect", refresh);
      socket.disconnect();
    };
  }, [load]);

  const stats = data
    ? [
        [
          "Today’s sales",
          formatCurrency(data.stats.todaySales),
          "Collected today",
        ],
        ["Total orders", String(data.stats.totalOrders), "Orders placed today"],
        ["Pending prep", String(data.stats.pendingOrders), "New and preparing"],
        [
          "Completed orders",
          String(data.stats.completedOrders),
          "Completed today",
        ],
      ]
    : [];
  const cash = data?.paymentTotals.CASH ?? 0;
  const online = data?.paymentTotals.ONLINE ?? 0;
  const paymentTotal = cash + online;
  const cashPercent = paymentTotal
    ? Math.round((cash / paymentTotal) * 100)
    : 0;
  const onlinePercent = paymentTotal ? 100 - cashPercent : 0;

  return (
    <>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ sm: "center" }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <div>
          <Typography variant="h4">Good afternoon</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Here’s what’s happening at your cafe today.
          </Typography>
        </div>
      </Stack>
      <OrderLookup />
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" onClick={() => void load()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      <div className="stats-grid">
        {(loading
          ? [
              "Today’s sales",
              "Total orders",
              "Pending prep",
              "Completed orders",
            ]
          : stats.map((item) => item[0])
        ).map((label, index) => (
          <Card key={label}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {label}
              </Typography>
              {loading ? (
                <CircularProgress size={24} sx={{ my: 1.5 }} />
              ) : (
                <>
                  <Typography variant="h5" sx={{ my: 1 }}>
                    {stats[index][1]}
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={0.5}
                    alignItems="center"
                    color="text.secondary"
                  >
                    <TrendingUpRounded fontSize="small" />
                    <Typography variant="caption">{stats[index][2]}</Typography>
                  </Stack>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="content-grid">
        <Card>
          <CardContent>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <div>
                <Typography variant="h6" fontWeight={700}>
                  Recent orders
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Latest orders from the system
                </Typography>
              </div>
              <Button
                endIcon={<ArrowForwardRounded />}
                onClick={() => navigate("/cashier/history")}
              >
                View all
              </Button>
            </Stack>
            {loading ? (
              <div className="state-box">
                <CircularProgress />
              </div>
            ) : !data?.recentOrders.length ? (
              <div className="state-box">
                <Typography color="text.secondary">
                  No orders have been placed yet today.
                </Typography>
              </div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>ORDER</th>
                      <th>CUSTOMER</th>
                      <th>ITEMS</th>
                      <th>TOTAL</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td>
                          <b>{order.tokenNumber}</b>
                        </td>
                        <td>{order.customerName}</td>
                        <td>
                          {order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0,
                          )}{" "}
                          items
                        </td>
                        <td>{formatCurrency(order.totalAmount)}</td>
                        <td>
                          <Chip
                            size="small"
                            label={order.status}
                            color={orderStatusColor(order.status)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
        <div className="side-stack">
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Payment summary
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Collected today by payment method
              </Typography>
              <Typography variant="h4" sx={{ my: 2 }}>
                {formatCurrency(paymentTotal)}
              </Typography>
              <div className="bar">
                <i style={{ width: `${cashPercent}%` }} />
              </div>
              <Stack
                direction="row"
                justifyContent="space-between"
                sx={{ mt: 1 }}
              >
                <Typography variant="caption">
                  Cash {cashPercent}% · {formatCurrency(cash)}
                </Typography>
                <Typography variant="caption">
                  Online {onlinePercent}% · {formatCurrency(online)}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Popular products
              </Typography>
              {loading ? (
                <div className="state-box">
                  <CircularProgress size={22} />
                </div>
              ) : !data?.popularProducts.length ? (
                <Typography color="text.secondary" sx={{ mt: 2 }}>
                  No product sales yet today.
                </Typography>
              ) : (
                data.popularProducts.map((product) => (
                  <Stack
                    key={product.productId}
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                    sx={{ mt: 2 }}
                  >
                    <Typography>{product.name}</Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ whiteSpace: "nowrap" }}
                    >
                      {product.quantity} sold
                    </Typography>
                  </Stack>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
