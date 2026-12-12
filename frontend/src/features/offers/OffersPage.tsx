import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import EditRounded from "@mui/icons-material/EditRounded";
import BlockRounded from "@mui/icons-material/BlockRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import type { DiscountType, Offer, OfferInput } from "../../types/offer";
import { offersApi } from "../../services/offers";
import { errorMessage } from "../../utils/errors";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { formatCurrency } from "../../utils/currency";
const dateInput = (value?: string) =>
  value
    ? new Date(
        new Date(value).getTime() - new Date(value).getTimezoneOffset() * 60000,
      )
        .toISOString()
        .slice(0, 16)
    : "";
export default function OffersPage() {
  const [rows, setRows] = useState<Offer[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [total, setTotal] = useState(0),
    [editing, setEditing] = useState<Offer | null>(null),
    [dialog, setDialog] = useState(false),
    [dialogError, setDialogError] = useState(""),
    [busy, setBusy] = useState(false),
    [remove, setRemove] = useState<Offer | null>(null),
    [name, setName] = useState(""),
    [description, setDescription] = useState(""),
    [type, setType] = useState<DiscountType>("PERCENTAGE"),
    [value, setValue] = useState(""),
    [minimum, setMinimum] = useState("0"),
    [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [active, setActive] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await offersApi.list({
        search: search || undefined,
        page,
        limit: 10,
      });
      setRows(data.items);
      setPages(Math.max(1, data.pagination.pages));
      setTotal(data.pagination.total);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [search, page]);
  useEffect(() => {
    void load();
  }, [load]);
  const open = (offer?: Offer) => {
    setDialogError("");
    setEditing(offer || null);
    setName(offer?.name || "");
    setDescription(offer?.description || "");
    setType(offer?.discountType || "PERCENTAGE");
    setValue(offer ? String(offer.discountValue) : "");
    setMinimum(String(offer?.minimumOrderAmount ?? 0));
    setStart(dateInput(offer?.startDate));
    setEnd(dateInput(offer?.endDate));
    setActive(offer?.isActive ?? true);
    setDialog(true);
  };
  const formError = () => {
    if (!name.trim()) return "Offer name is required";
    if (!value || Number(value) <= 0 || !Number.isFinite(Number(value)))
      return "Discount value must be greater than 0";
    if (type === "PERCENTAGE" && Number(value) > 100)
      return "Percentage discount cannot exceed 100";
    if (
      minimum === "" ||
      Number(minimum) < 0 ||
      !Number.isFinite(Number(minimum))
    )
      return "Minimum order amount cannot be negative";
    if (
      !start ||
      !end ||
      !Number.isFinite(new Date(start).getTime()) ||
      !Number.isFinite(new Date(end).getTime()) ||
      new Date(end) <= new Date(start)
    )
      return "End date must be after start date";
    return "";
  };
  const save = async () => {
    const invalid = formError();
    if (invalid) {
      setDialogError(invalid);
      return;
    }
    setBusy(true);
    const payload: OfferInput = {
      name: name.trim(),
      description: description.trim() || undefined,
      discountType: type,
      discountValue: Number(value),
      minimumOrderAmount: Number(minimum),
      startDate: new Date(start).toISOString(),
      endDate: new Date(end).toISOString(),
      isActive: active,
    };
    try {
      if (editing) await offersApi.update(editing._id, payload);
      else await offersApi.create(payload);
      setDialog(false);
      setNotice(editing ? "Offer updated" : "Offer created");
      await load();
    } catch (e) {
      setDialogError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const deactivate = async () => {
    if (!remove) return;
    setBusy(true);
    try {
      await offersApi.deactivate(remove._id);
      setRemove(null);
      setNotice("Offer deactivated");
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 3 }}
      >
        <div>
          <Typography variant="h4">Offers</Typography>
          <Typography color="text.secondary">
            Create and manage promotions for your customers.
          </Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => open()}
        >
          Add offer
        </Button>
      </Stack>
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError("")}
          action={
            <Button color="inherit" onClick={() => void load()}>
              Retry
            </Button>
          }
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
              placeholder="Search offers"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              InputProps={{
                startAdornment: <SearchRounded color="action" sx={{ mr: 1 }} />,
              }}
            />
            <Typography
              color="text.secondary"
              sx={{ alignSelf: "center", ml: "auto!important" }}
            >
              {total} offers
            </Typography>
          </Stack>
          {loading ? (
            <div className="state-box">
              <CircularProgress />
            </div>
          ) : rows.length === 0 ? (
            <div className="state-box">
              <Typography color="text.secondary">
                No offers found. Create an offer to get started.
              </Typography>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>OFFER</th>
                    <th>DISCOUNT</th>
                    <th>MIN. ORDER</th>
                    <th>STARTS</th>
                    <th>ENDS</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row._id}>
                      <td>
                        <b>{row.name}</b>
                        {row.description && (
                          <Typography
                            variant="caption"
                            display="block"
                            color="text.secondary"
                          >
                            {row.description}
                          </Typography>
                        )}
                      </td>
                      <td>
                        {row.discountType === "PERCENTAGE"
                          ? `${row.discountValue}%`
                          : `${formatCurrency(Number(row.discountValue))}`}
                      </td>
                      <td>{formatCurrency(Number(row.minimumOrderAmount))}</td>
                      <td>{new Date(row.startDate).toLocaleDateString()}</td>
                      <td>{new Date(row.endDate).toLocaleDateString()}</td>
                      <td>
                        <span
                          className={`status ${row.isActive ? "completed" : "pending"}`}
                        >
                          {row.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <IconButton
                          aria-label={`Edit ${row.name}`}
                          onClick={() => open(row)}
                        >
                          <EditRounded />
                        </IconButton>
                        {row.isActive && (
                          <IconButton
                            aria-label={`Deactivate ${row.name}`}
                            onClick={() => setRemove(row)}
                          >
                            <BlockRounded />
                          </IconButton>
                        )}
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
                  color="primary"
                />
              </Stack>
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog
        open={dialog}
        onClose={() => !busy && setDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{editing ? "Edit offer" : "Add offer"}</DialogTitle>
        <DialogContent>
          {dialogError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {dialogError}
            </Alert>
          )}
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              required
              label="Offer name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <TextField
              label="Description"
              multiline
              minRows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <FormControl>
              <InputLabel>Discount type</InputLabel>
              <Select
                label="Discount type"
                value={type}
                onChange={(e) => setType(e.target.value as DiscountType)}
              >
                <MenuItem value="PERCENTAGE">Percentage</MenuItem>
                <MenuItem value="FIXED">Fixed amount</MenuItem>
              </Select>
            </FormControl>
            <TextField
              required
              type="number"
              label={
                type === "PERCENTAGE"
                  ? "Discount value (%)"
                  : "Discount value (INR)"
              }
              value={value}
              onChange={(e) => setValue(e.target.value)}
              inputProps={{
                min: 0,
                step: "any",
                max: type === "PERCENTAGE" ? 100 : undefined,
              }}
            />
            <TextField
              required
              type="number"
              label="Minimum order amount (INR)"
              value={minimum}
              onChange={(e) => setMinimum(e.target.value)}
              inputProps={{ min: 0, step: "0.01" }}
            />
            <TextField
              required
              type="datetime-local"
              label="Start date"
              InputLabelProps={{ shrink: true }}
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
            <TextField
              required
              type="datetime-local"
              label="End date"
              InputLabelProps={{ shrink: true }}
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
              }
              label="Active"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={busy}
            onClick={() => void save()}
          >
            {busy ? (
              <CircularProgress size={20} />
            ) : editing ? (
              "Save changes"
            ) : (
              "Create offer"
            )}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={!!remove}
        title="Deactivate offer?"
        body={`${remove?.name} will be deactivated and retained in the offer list.`}
        busy={busy}
        onClose={() => setRemove(null)}
        onConfirm={() => void deactivate()}
      />
      <Snackbar
        open={!!notice}
        autoHideDuration={3000}
        onClose={() => setNotice("")}
      >
        <Alert severity="success">{notice}</Alert>
      </Snackbar>
    </>
  );
}
