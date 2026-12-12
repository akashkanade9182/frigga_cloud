import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
} from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import RemoveRounded from "@mui/icons-material/RemoveRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import PrintRounded from "@mui/icons-material/PrintRounded";
import { productsApi } from "../../services/products";
import { categoriesApi } from "../../services/categories";
import { offersApi } from "../../services/offers";
import { ordersApi } from "../../services/orders";
import type { Category, Product } from "../../types/catalog";
import type { Offer } from "../../types/offer";
import type { Order, PaymentMethod } from "../../types/order";
import { errorMessage } from "../../utils/errors";
import { formatCurrency } from "../../utils/currency";
type CartRow = { product: Product; quantity: number };
export default function NewOrderPage() {
  const [products, setProducts] = useState<Product[]>([]),
    [cats, setCats] = useState<Category[]>([]),
    [offers, setOffers] = useState<Offer[]>([]),
    [cart, setCart] = useState<CartRow[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [search, setSearch] = useState(""),
    [cat, setCat] = useState(""),
    [customerName, setCustomerName] = useState(""),
    [customerMobile, setCustomerMobile] = useState(""),
    [customerEmail, setCustomerEmail] = useState(""),
    [offerId, setOfferId] = useState(""),
    [payment, setPayment] = useState<PaymentMethod>("CASH"),
    [busy, setBusy] = useState(false),
    [success, setSuccess] = useState<Order | null>(null);
  useEffect(() => {
    (async () => {
      try {
        const [p, c, o] = await Promise.all([
          productsApi.list({ isAvailable: true, limit: 100 }),
          categoriesApi.list(),
          offersApi.list({ limit: 100 }),
        ]);
        setProducts(p.items.filter((x) => x.isAvailable));
        setCats(c);
        const now = Date.now();
        setOffers(
          o.items.filter(
            (x) =>
              x.isActive &&
              new Date(x.startDate).getTime() <= now &&
              new Date(x.endDate).getTime() >= now,
          ),
        );
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);
  const visible = products.filter(
    (p) =>
      (!search || p.name.toLowerCase().includes(search.toLowerCase())) &&
      (!cat ||
        (typeof p.category === "string" ? p.category : p.category._id) === cat),
  );
  const subtotal = useMemo(
    () =>
      cart.reduce((sum, r) => sum + Number(r.product.price) * r.quantity, 0),
    [cart],
  );
  const selectedOffer = offers.find((o) => o._id === offerId);
  const estimatedDiscount =
    selectedOffer && subtotal >= selectedOffer.minimumOrderAmount
      ? Math.min(
          subtotal,
          selectedOffer.discountType === "PERCENTAGE"
            ? (subtotal * selectedOffer.discountValue) / 100
            : selectedOffer.discountValue,
        )
      : 0;
  const add = (product: Product) =>
    setCart((old) => {
      const found = old.find((r) => r.product._id === product._id);
      return found
        ? old.map((r) =>
            r.product._id === product._id
              ? { ...r, quantity: r.quantity + 1 }
              : r,
          )
        : [...old, { product, quantity: 1 }];
    });
  const quantity = (id: string, delta: number) =>
    setCart((old) =>
      old
        .map((r) =>
          r.product._id === id ? { ...r, quantity: r.quantity + delta } : r,
        )
        .filter((r) => r.quantity > 0),
    );
  const submit = async () => {
    if (!customerName.trim() || !customerMobile.trim() || !cart.length) {
      setError("Enter customer details and add at least one product.");
      return;
    }
    if (
      customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      setError("Enter a valid email address or leave the email field blank.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const order = await ordersApi.create({
        customerName,
        customerMobile,
        customerEmail: customerEmail.trim() || undefined,
        items: cart.map((r) => ({
          productId: r.product._id,
          quantity: r.quantity,
        })),
        offerId: offerId || undefined,
        paymentMethod: payment,
      });
      setSuccess(order);
      setCart([]);
      setOfferId("");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Typography variant="h4">New order</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Build an order and record payment at the counter.
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <div className="pos-grid">
        <section>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search menu"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
              >
                <MenuItem value="">All categories</MenuItem>
                {cats.map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          {loading ? (
            <div className="state-box">
              <CircularProgress />
            </div>
          ) : visible.length === 0 ? (
            <div className="state-box">
              No available products match your search.
            </div>
          ) : (
            <div className="pos-products">
              {visible.map((p) => (
                <Card key={p._id}>
                  <CardActionArea onClick={() => add(p)}>
                    <CardContent>
                      <Typography fontWeight={700}>{p.name}</Typography>
                      <Typography
                        color="text.secondary"
                        variant="body2"
                        sx={{ mt: 1 }}
                      >
                        {formatCurrency(Number(p.price))}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              ))}
            </div>
          )}
        </section>
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>
              Current order
            </Typography>
            <Stack spacing={1.5} sx={{ my: 2 }}>
              <TextField
                size="small"
                label="Customer name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <TextField
                size="small"
                label="Customer mobile"
                required
                value={customerMobile}
                onChange={(e) => setCustomerMobile(e.target.value)}
              />
              <TextField
                size="small"
                type="email"
                label="Customer email (optional)"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                helperText="Receipt and order status updates by email"
              />
            </Stack>
            {cart.length === 0 ? (
              <Typography color="text.secondary" sx={{ py: 2 }}>
                Select products to add them to the order.
              </Typography>
            ) : (
              cart.map((r) => (
                <Stack
                  key={r.product._id}
                  direction="row"
                  alignItems="center"
                  spacing={0.5}
                  sx={{ py: 1 }}
                >
                  <div style={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={650}>
                      {r.product.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatCurrency(Number(r.product.price))} each
                    </Typography>
                  </div>
                  <IconButton
                    size="small"
                    onClick={() => quantity(r.product._id, -1)}
                  >
                    <RemoveRounded fontSize="small" />
                  </IconButton>
                  <Typography>{r.quantity}</Typography>
                  <IconButton
                    size="small"
                    onClick={() => quantity(r.product._id, 1)}
                  >
                    <AddRounded fontSize="small" />
                  </IconButton>
                  <Typography sx={{ minWidth: 60, textAlign: "right" }}>
                    {formatCurrency(Number(r.product.price) * r.quantity)}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() =>
                      setCart((c) =>
                        c.filter((x) => x.product._id !== r.product._id),
                      )
                    }
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                </Stack>
              ))
            )}
            <Divider sx={{ my: 1.5 }} />
            <FormControl fullWidth size="small">
              <InputLabel>Offer</InputLabel>
              <Select
                label="Offer"
                value={offerId}
                onChange={(e) => setOfferId(e.target.value)}
              >
                <MenuItem value="">No offer</MenuItem>
                {offers.map((o) => (
                  <MenuItem
                    key={o._id}
                    value={o._id}
                    disabled={subtotal < o.minimumOrderAmount}
                  >
                    {o.name} —{" "}
                    {o.discountType === "PERCENTAGE"
                      ? `${o.discountValue}%`
                      : `${formatCurrency(o.discountValue)}`}{" "}
                    {subtotal < o.minimumOrderAmount
                      ? `(min ${formatCurrency(o.minimumOrderAmount)})`
                      : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small" sx={{ mt: 1.5 }}>
              <InputLabel>Payment method</InputLabel>
              <Select
                label="Payment method"
                value={payment}
                onChange={(e) => setPayment(e.target.value as PaymentMethod)}
              >
                <MenuItem value="CASH">Cash</MenuItem>
                <MenuItem value="ONLINE">Online (recorded)</MenuItem>
              </Select>
            </FormControl>
            <Stack spacing={0.7} sx={{ mt: 2 }}>
              <Stack direction="row" justifyContent="space-between">
                <Typography>Subtotal</Typography>
                <Typography>{formatCurrency(subtotal)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography>
                  Discount {selectedOffer ? `(${selectedOffer.name})` : ""}
                </Typography>
                <Typography>−{formatCurrency(estimatedDiscount)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography fontWeight={750}>Estimated total</Typography>
                <Typography fontWeight={750}>
                  {formatCurrency(subtotal - estimatedDiscount)}
                </Typography>
              </Stack>
            </Stack>
            <Button
              fullWidth
              variant="contained"
              sx={{ mt: 2 }}
              disabled={
                busy ||
                cart.length === 0 ||
                !customerName.trim() ||
                !customerMobile.trim()
              }
              onClick={() => void submit()}
            >
              {busy ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Confirm order"
              )}
            </Button>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              sx={{ mt: 1 }}
            >
              Final pricing and offer eligibility are verified by the server.
            </Typography>
          </CardContent>
        </Card>
      </div>
      <ReceiptDialog
        order={success}
        onClose={() => {
          setSuccess(null);
          setCustomerName("");
          setCustomerMobile("");
          setCustomerEmail("");
        }}
      />
    </>
  );
}
function ReceiptDialog({
  order,
  onClose,
}: {
  order: Order | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!order} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Order confirmed</DialogTitle>
      <DialogContent>
        <div className="receipt" id="bill-receipt">
          <Typography align="center" fontWeight={800}>
            CafePOS
          </Typography>
          <Typography align="center">Order receipt</Typography>
          <Divider sx={{ my: 1 }} />
          {order && (
            <>
              <Typography>
                Token: <b>{order.tokenNumber}</b>
              </Typography>
              <Typography>
                {new Date(order.createdAt).toLocaleString()}
              </Typography>
              <Typography>
                {order.customerName} · {order.customerMobile}
              </Typography>
              <Divider sx={{ my: 1 }} />
              {order.items.map((i) => (
                <Stack
                  key={i.productId}
                  direction="row"
                  justifyContent="space-between"
                >
                  <span>
                    {i.productName} × {i.quantity}
                    <br />@ {formatCurrency(Number(i.unitPrice))}
                  </span>
                  <span>{formatCurrency(Number(i.subtotal))}</span>
                </Stack>
              ))}
              <Divider sx={{ my: 1 }} />
              <Stack direction="row" justifyContent="space-between">
                <span>Subtotal</span>
                <span>{formatCurrency(Number(order.subtotal))}</span>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <span>
                  Discount
                  {order.appliedOfferName ? ` · ${order.appliedOfferName}` : ""}
                </span>
                <span>−{formatCurrency(Number(order.discountAmount))}</span>
              </Stack>
              <Stack
                direction="row"
                justifyContent="space-between"
                fontWeight={800}
              >
                <span>Total</span>
                <span>{formatCurrency(Number(order.totalAmount))}</span>
              </Stack>
              <Typography sx={{ mt: 1 }}>
                Payment: {order.paymentMethod}
              </Typography>
            </>
          )}
        </div>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 2, wordBreak: "break-all" }}
        >
          Customer tracking link:{" "}
          {window.location.origin +
            String.fromCharCode(47) +
            "track" +
            String.fromCharCode(47) +
            order?.trackingToken}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() =>
            void navigator.clipboard.writeText(
              window.location.origin +
                String.fromCharCode(47) +
                "track" +
                String.fromCharCode(47) +
                order?.trackingToken,
            )
          }
        >
          Copy tracking link
        </Button>
        <Button onClick={onClose}>Done</Button>
        <Button startIcon={<PrintRounded />} onClick={() => window.print()}>
          Print bill
        </Button>
      </DialogActions>
    </Dialog>
  );
}
