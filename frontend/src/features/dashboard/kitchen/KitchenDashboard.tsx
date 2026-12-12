import { useCallback, useEffect, useMemo, useState } from "react";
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
import AccessTimeRounded from "@mui/icons-material/AccessTimeRounded";
import WifiRounded from "@mui/icons-material/WifiRounded";
import WifiOffRounded from "@mui/icons-material/WifiOffRounded";
import { ordersApi } from "../../../services/orders";
import { socket } from "../../../services/socket";
import type { Order, OrderStatus } from "../../../types/order";
import { errorMessage } from "../../../utils/errors";
import "./KitchenDashboard.css";
import OrderLookup from "../../../components/common/OrderLookup";
const activeStatuses: OrderStatus[] = ["CONFIRMED", "PREPARING", "READY"];
const oldestFirst = (a: Order, b: Order) =>
  new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
export default function KitchenDashboard({
  statusFilter,
}: {
  statusFilter?: Extract<OrderStatus, "CONFIRMED" | "PREPARING" | "READY">;
} = {}) {
  const [orders, setOrders] = useState<Order[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [connected, setConnected] = useState(socket.connected),
    [updating, setUpdating] = useState(""),
    [newCount, setNewCount] = useState(0);
  const load = useCallback(async () => {
    setError("");
    try {
      const result = await ordersApi.list({ page: 1, limit: 100 });
      setOrders(
        result.items
          .filter((o) => activeStatuses.includes(o.status))
          .sort(oldestFirst),
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const onConnect = () => {
        setConnected(true);
        void load();
      },
      onDisconnect = () => setConnected(false);
    const onCreated = (order: Order) => {
      setOrders((old) => {
        if (old.some((o) => o._id === order._id)) return old;
        setNewCount((n) => n + 1);
        return [...old, order].sort(oldestFirst);
      });
    };
    const onStatus = (order: Order) =>
      setOrders((old) => {
        const present = old.some((o) => o._id === order._id);
        if (!present && activeStatuses.includes(order.status))
          return [...old, order].sort(oldestFirst);
        return old
          .map((o) => (o._id === order._id ? order : o))
          .sort(oldestFirst);
      });
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("order:created", onCreated);
    socket.on("order:status:updated", onStatus);
    socket.connect();
    void load();
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("order:created", onCreated);
      socket.off("order:status:updated", onStatus);
      socket.disconnect();
    };
  }, [load]);
  const transition = async (order: Order, status: OrderStatus) => {
    setUpdating(order._id);
    setError("");
    try {
      const updated = await ordersApi.updateStatus(order._id, status);
      setOrders((old) =>
        old.map((o) => (o._id === updated._id ? updated : o)).sort(oldestFirst),
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setUpdating("");
    }
  };
  const groups = useMemo(
    () => ({
      CONFIRMED: orders
        .filter((o) => o.status === "CONFIRMED")
        .sort(oldestFirst),
      PREPARING: orders
        .filter((o) => o.status === "PREPARING")
        .sort(oldestFirst),
      READY: orders.filter((o) => o.status === "READY").sort(oldestFirst),
    }),
    [orders],
  );
  const visibleStatuses = statusFilter
    ? [statusFilter]
    : (["CONFIRMED", "PREPARING", "READY"] as const);
  const delivered = orders.filter(
    (o) => o.status === "DELIVERED" || o.status === "COMPLETED",
  ).length;
  return (
    <>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        sx={{ mb: 2 }}
      >
        <div>
          <Typography variant="h4">Kitchen display</Typography>
          <Typography color="text.secondary">
            Work through active orders in arrival order.
          </Typography>
        </div>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            size="small"
            icon={connected ? <WifiRounded /> : <WifiOffRounded />}
            color={connected ? "success" : "default"}
            label={connected ? "Live" : "Reconnecting"}
          />
          {newCount > 0 && (
            <Chip
              size="small"
              color="primary"
              label={`${newCount} new`}
              onClick={() => setNewCount(0)}
            />
          )}
        </Stack>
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
      <div className="kitchen-stats">
        <Stat label="Incoming" value={groups.CONFIRMED.length} />
        <Stat label="Preparing" value={groups.PREPARING.length} />
        <Stat label="Ready" value={groups.READY.length} />
        <Stat label="Delivered" value={delivered} />
      </div>
      {loading ? (
        <div className="state-box">
          <CircularProgress />
        </div>
      ) : (
        <div className="kitchen-columns">
          {visibleStatuses.map((status) => (
            <section className="kitchen-column" key={status}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 1.5 }}
              >
                <Typography variant="h6" fontWeight={750}>
                  {status === "CONFIRMED"
                    ? "New orders"
                    : status === "PREPARING"
                      ? "Preparing"
                      : "Ready"}
                </Typography>
                <Chip size="small" label={groups[status].length} />
              </Stack>
              {groups[status].length === 0 ? (
                <Card>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">
                      No orders in this lane.
                    </Typography>
                  </CardContent>
                </Card>
              ) : (
                groups[status].map((order) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    updating={updating === order._id}
                    onAction={(next) => void transition(order, next)}
                  />
                ))
              )}
            </section>
          ))}
        </div>
      )}
      {!connected && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 2 }}
        >
          Live updates will resume automatically when the connection returns.
        </Typography>
      )}
    </>
  );
}
function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent sx={{ py: "14px!important" }}>
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
        <Typography variant="h5">{value}</Typography>
      </CardContent>
    </Card>
  );
}
function OrderCard({
  order,
  updating,
  onAction,
}: {
  order: Order;
  updating: boolean;
  onAction: (status: OrderStatus) => void;
}) {
  return (
    <Card className="kitchen-order">
      <CardContent>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Typography className="kitchen-token">{order.tokenNumber}</Typography>
          <Chip
            size="small"
            color={
              order.status === "READY"
                ? "success"
                : order.status === "PREPARING"
                  ? "warning"
                  : "default"
            }
            label={order.status}
          />
        </Stack>
        <Typography fontWeight={650} sx={{ mt: 1 }}>
          {order.customerName}
        </Typography>
        <Stack
          direction="row"
          spacing={0.5}
          alignItems="center"
          color="text.secondary"
          sx={{ mt: 0.5 }}
        >
          <AccessTimeRounded sx={{ fontSize: 16 }} />
          <Typography variant="caption">
            {new Date(order.createdAt).toLocaleString()}
          </Typography>
        </Stack>
        <div className="kitchen-items">
          {order.items.map((item, index) => (
            <Stack
              key={`${item.productId}-${index}`}
              direction="row"
              justifyContent="space-between"
              sx={{ py: 0.7 }}
            >
              <Typography variant="body2">{item.productName}</Typography>
              <Typography fontWeight={700}>× {item.quantity}</Typography>
            </Stack>
          ))}
        </div>
        {order.status === "CONFIRMED" ? (
          <Button
            fullWidth
            variant="contained"
            disabled={updating}
            onClick={() => onAction("PREPARING")}
          >
            {updating ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Start preparing"
            )}
          </Button>
        ) : order.status === "PREPARING" ? (
          <Button
            fullWidth
            variant="contained"
            color="success"
            disabled={updating}
            onClick={() => onAction("READY")}
          >
            {updating ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Mark as ready"
            )}
          </Button>
        ) : order.status === "READY" ? (
          <Button
            fullWidth
            variant="contained"
            disabled={updating}
            onClick={() => onAction("DELIVERED")}
          >
            {updating ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Mark as delivered"
            )}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
