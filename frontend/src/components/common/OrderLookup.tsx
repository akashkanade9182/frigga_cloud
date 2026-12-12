import { useEffect, useState, type FormEvent } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchRounded from "@mui/icons-material/SearchRounded";
import { ordersApi } from "../../services/orders";
import { socket } from "../../services/socket";
import type { Order } from "../../types/order";
import { errorMessage } from "../../utils/errors";
import { formatCurrency } from "../../utils/currency";

export default function OrderLookup() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onStatus = (updated: Order) => {
      setResults((current) =>
        current.map((order) => (order._id === updated._id ? updated : order)),
      );
    };
    socket.on("order:status:updated", onStatus);
    socket.connect();
    return () => {
      socket.off("order:status:updated", onStatus);
      socket.disconnect();
    };
  }, []);

  const search = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const page = await ordersApi.list({ search: value, page: 1, limit: 10 });
      setResults(page.items);
    } catch (err) {
      setResults([]);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" fontWeight={700}>
          Find an order
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Search by bill ID / order token to check its current status.
        </Typography>
        <Stack
          component="form"
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          onSubmit={search}
        >
          <TextField
            fullWidth
            size="small"
            label="Bill ID / order token"
            placeholder="e.g. 260612-1234"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            inputProps={{ "aria-label": "Search order by bill ID" }}
          />
          <Button
            type="submit"
            variant="contained"
            startIcon={
              loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <SearchRounded />
              )
            }
            disabled={loading || !query.trim()}
          >
            Search
          </Button>
        </Stack>
        {error && (
          <Alert severity="error" sx={{ mt: 1.5 }}>
            {error}
          </Alert>
        )}
        {searched && !loading && !error && results.length === 0 && (
          <Typography color="text.secondary" sx={{ mt: 1.5 }}>
            No order matched that bill ID.
          </Typography>
        )}
        {results.length > 0 && (
          <div className="table-scroll" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr>
                  <th>BILL ID</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                  <th>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {results.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <b>{order.tokenNumber}</b>
                    </td>
                    <td>{order.customerName}</td>
                    <td>{new Date(order.createdAt).toLocaleString()}</td>
                    <td>
                      <span className={`status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{formatCurrency(Number(order.totalAmount))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
