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
import NotificationsActiveRounded from "@mui/icons-material/NotificationsActiveRounded";
import NotificationsOffRounded from "@mui/icons-material/NotificationsOffRounded";
import { useParams } from "react-router-dom";
import { notificationsApi } from "../../services/notifications";
import type {
  CustomerNotification,
  TrackingOrder,
} from "../../services/notifications";
import { socket } from "../../services/socket";
import { errorMessage } from "../../utils/errors";
import "./TrackingPage.css";
function decodeKey(value: string) {
  const pad = "=".repeat((4 - (value.length % 4)) % 4);
  const raw = atob((value + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
const steps = ["CONFIRMED", "PREPARING", "READY"] as const;
export default function TrackingPage() {
  const { trackingToken = "" } = useParams();
  const [order, setOrder] = useState<TrackingOrder | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [pushState, setPushState] = useState(""),
    [notification, setNotification] = useState<CustomerNotification | null>(
      null,
    ),
    [permission, setPermission] = useState<NotificationPermission | undefined>(
      typeof Notification === "undefined" ? undefined : Notification.permission,
    );
  const load = useCallback(async () => {
    setError("");
    try {
      setOrder(await notificationsApi.track(trackingToken));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [trackingToken]);
  useEffect(() => {
    void load();
    const onNotification = (event: CustomerNotification) => {
      if (event.trackingToken === trackingToken) {
        setNotification(event);
        setOrder((old) =>
          old
            ? { ...old, status: event.status, updatedAt: event.timestamp }
            : old,
        );
      }
    };
    const onOrderStatus = (event: {
      tokenNumber: string;
      status: TrackingOrder["status"];
      updatedAt: string;
    }) =>
      setOrder((current) =>
        current && current.tokenNumber === event.tokenNumber
          ? { ...current, status: event.status, updatedAt: event.updatedAt }
          : current,
      );
    socket.on("customer:notification", onNotification);
    socket.on("order:status:updated", onOrderStatus);
    socket.connect();
    socket.emit(
      "tracking:subscribe",
      trackingToken,
      (result: { success: boolean }) => {
        if (!result.success)
          setError("Could not connect to this order tracking link.");
      },
    );
    return () => {
      socket.off("customer:notification", onNotification);
      socket.off("order:status:updated", onOrderStatus);
      socket.disconnect();
    };
  }, [load, trackingToken]);
  const enablePush = async () => {
    setPushState("");
    if (
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      typeof Notification === "undefined"
    ) {
      setPushState(
        "This browser does not support push notifications. You can keep this page open for live updates.",
      );
      return;
    }
    if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) {
      setPushState(
        "Browser notifications are not configured for this site. Live page updates are still available.",
      );
      return;
    }
    try {
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult);
      if (permissionResult !== "granted") {
        setPushState(
          permissionResult === "denied"
            ? "Notifications are blocked in this browser. Live page updates will continue while this page is open."
            : "Notification permission was not granted.",
        );
        return;
      }
      const registration = await navigator.serviceWorker.register("/sw.js");
      const ready = await navigator.serviceWorker.ready;
      const sub =
        (await ready.pushManager.getSubscription()) ||
        (await ready.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeKey(
            import.meta.env.VITE_VAPID_PUBLIC_KEY,
          ),
        }));
      const json = sub.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth)
        throw new Error(
          "The browser returned an incomplete push subscription.",
        );
      await notificationsApi.subscribe(trackingToken, {
        endpoint: json.endpoint,
        keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
      });
      void registration;
      setPushState("Browser notifications are enabled for this order.");
    } catch (e) {
      setPushState(errorMessage(e));
    }
  };
  if (loading)
    return (
      <div className="state-box">
        <CircularProgress />
      </div>
    );
  if (error && !order)
    return (
      <Card sx={{ maxWidth: 680, mx: "auto", mt: 8 }}>
        <CardContent>
          <Alert severity="error">{error}</Alert>
        </CardContent>
      </Card>
    );
  const step = order
    ? order.status === "DELIVERED" || order.status === "COMPLETED"
      ? 2
      : steps.indexOf(order.status as (typeof steps)[number])
    : -1;
  return (
    <div className="tracking-page">
      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
          >
            <div>
              <Typography color="text.secondary">
                CafePOS · Order tracking
              </Typography>
              <Typography variant="h4" sx={{ mt: 1 }}>
                Order {order?.tokenNumber}
              </Typography>
            </div>
            <Chip
              color={
                order?.status === "READY"
                  ? "success"
                  : order?.status === "PREPARING"
                    ? "warning"
                    : "default"
              }
              label={order?.status}
            />
          </Stack>
          {notification && (
            <Alert severity="info" sx={{ mt: 2 }}>
              {notification.message}
            </Alert>
          )}
          {error && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
          <Typography sx={{ mt: 3 }} fontWeight={650}>
            Order progress
          </Typography>
          <div className="tracking-steps">
            {steps.map((s, index) => (
              <div
                key={s}
                className={
                  index <= step ? "tracking-step active" : "tracking-step"
                }
              >
                <span>{index + 1}</span>
                <Typography variant="body2">
                  {s === "CONFIRMED"
                    ? "Confirmed"
                    : s === "PREPARING"
                      ? "Preparing"
                      : "Ready"}
                </Typography>
              </div>
            ))}
          </div>
          {order?.status === "COMPLETED" && (
            <Alert severity="success" sx={{ mt: 2 }}>
              This order has been collected. Thank you!
            </Alert>
          )}
          {order?.status === "CANCELLED" && (
            <Alert severity="error" sx={{ mt: 2 }}>
              This order was cancelled. Please contact the cafe for assistance.
            </Alert>
          )}
          <Typography variant="h6" sx={{ mt: 3 }}>
            Your items
          </Typography>
          {order?.items.map((item, index) => (
            <Stack
              key={`${item.productName}-${index}`}
              direction="row"
              justifyContent="space-between"
              sx={{ py: 1, borderBottom: "1px solid #edf0f4" }}
            >
              <Typography>{item.productName}</Typography>
              <Typography fontWeight={700}>× {item.quantity}</Typography>
            </Stack>
          ))}
          <Alert severity="info" sx={{ mt: 3 }}>
            Please collect your order from the cafe counter when the status
            changes to <b>Ready</b>. Keep your token number handy.
          </Alert>
          <Button
            sx={{ mt: 2 }}
            variant="outlined"
            startIcon={
              permission === "granted" ? (
                <NotificationsActiveRounded />
              ) : (
                <NotificationsOffRounded />
              )
            }
            onClick={() => void enablePush()}
            disabled={permission === "granted" && pushState.includes("enabled")}
          >
            {permission === "granted" && pushState.includes("enabled")
              ? "Notifications enabled"
              : "Enable browser notifications"}
          </Button>
          {pushState && (
            <Typography
              role="status"
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              {pushState}
            </Typography>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
