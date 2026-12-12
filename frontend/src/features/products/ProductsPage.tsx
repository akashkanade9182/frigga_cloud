import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Checkbox,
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
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import { productsApi } from "../../services/products";
import { categoriesApi } from "../../services/categories";
import type { Category, Product } from "../../types/catalog";
import { errorMessage } from "../../utils/errors";
import { formatCurrency } from "../../utils/currency";
import ConfirmDialog from "../../components/common/ConfirmDialog";
export default function ProductsPage() {
  const [rows, setRows] = useState<Product[]>([]),
    [categories, setCategories] = useState<Category[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [search, setSearch] = useState(""),
    [categoryFilter, setCategoryFilter] = useState(""),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [total, setTotal] = useState(0),
    [editing, setEditing] = useState<Product | null>(null),
    [dialog, setDialog] = useState(false),
    [busy, setBusy] = useState(false),
    [remove, setRemove] = useState<Product | null>(null),
    [name, setName] = useState(""),
    [description, setDescription] = useState(""),
    [price, setPrice] = useState(""),
    [category, setCategory] = useState(""),
    [imageUrl, setImageUrl] = useState(""),
    [available, setAvailable] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [result, cats] = await Promise.all([
        productsApi.list({
          search: search || undefined,
          category: categoryFilter || undefined,
          page,
          limit: 10,
        }),
        categoriesApi.list(),
      ]);
      setRows(result.items);
      setPages(Math.max(1, result.pagination.pages));
      setTotal(result.pagination.total);
      setCategories(cats);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, page]);
  useEffect(() => {
    void load();
  }, [load]);
  const open = (item?: Product) => {
    setEditing(item || null);
    setName(item?.name || "");
    setDescription(item?.description || "");
    setPrice(item ? String(item.price) : "");
    setCategory(
      typeof item?.category === "string"
        ? item.category
        : item?.category._id || "",
    );
    setImageUrl(item?.imageUrl || "");
    setAvailable(item?.isAvailable ?? true);
    setDialog(true);
  };
  const save = async () => {
    setBusy(true);
    const body = {
      name,
      description,
      price: Number(price),
      category,
      imageUrl,
      isAvailable: available,
    };
    try {
      if (editing) await productsApi.update(editing._id, body);
      else await productsApi.create(body);
      setDialog(false);
      setNotice(editing ? "Product updated" : "Product created");
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const del = async () => {
    if (!remove) return;
    setBusy(true);
    try {
      await productsApi.remove(remove._id);
      setRemove(null);
      setNotice("Product marked unavailable");
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const toggle = async (item: Product) => {
    try {
      await productsApi.update(item._id, { isAvailable: !item.isAvailable });
      setNotice(`Product ${item.isAvailable ? "deactivated" : "activated"}`);
      await load();
    } catch (e) {
      setError(errorMessage(e));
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
          <Typography variant="h4">Products</Typography>
          <Typography color="text.secondary">
            Manage the items available on your menu.
          </Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => open()}
        >
          Add product
        </Button>
      </Stack>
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
      <Card>
        <CardContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <TextField
              size="small"
              placeholder="Search products"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              InputProps={{
                startAdornment: <SearchRounded color="action" sx={{ mr: 1 }} />,
              }}
            />
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="">All categories</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography
              color="text.secondary"
              sx={{ alignSelf: "center", ml: "auto!important" }}
            >
              {total} products
            </Typography>
          </Stack>
          {loading ? (
            <div className="state-box">
              <CircularProgress />
            </div>
          ) : rows.length === 0 ? (
            <div className="state-box">
              <Typography color="text.secondary">
                No products found. Try changing your filters or add a product.
              </Typography>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>AVAILABILITY</th>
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
                        {typeof row.category === "string"
                          ? categories.find((c) => c._id === row.category)
                              ?.name || "—"
                          : row.category?.name || "—"}
                      </td>
                      <td>{formatCurrency(Number(row.price))}</td>
                      <td>
                        <FormControlLabel
                          control={
                            <Switch
                              size="small"
                              checked={row.isAvailable}
                              onChange={() => void toggle(row)}
                              inputProps={{
                                "aria-label": `Availability for ${row.name}`,
                              }}
                            />
                          }
                          label={row.isAvailable ? "Available" : "Unavailable"}
                        />
                      </td>
                      <td>
                        <IconButton
                          aria-label={`Edit ${row.name}`}
                          onClick={() => open(row)}
                        >
                          <EditRounded />
                        </IconButton>
                        <IconButton
                          aria-label={`Delete ${row.name}`}
                          onClick={() => setRemove(row)}
                        >
                          <DeleteOutlineRounded />
                        </IconButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Stack alignItems="center" sx={{ pt: 2 }}>
                <Pagination
                  count={pages}
                  page={page}
                  onChange={(_, p) => setPage(p)}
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
        <DialogTitle>{editing ? "Edit product" : "Add product"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              required
              label="Product name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              multiline
              minRows={2}
            />
            <TextField
              required
              type="number"
              label="Price (INR)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputProps={{ min: 0, step: "0.01" }}
            />
            <FormControl required>
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                />
              }
              label="Available for ordering"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={
              busy ||
              !name.trim() ||
              !category ||
              price === "" ||
              Number(price) < 0 ||
              !Number.isFinite(Number(price))
            }
            onClick={() => void save()}
          >
            {busy ? (
              <CircularProgress size={20} />
            ) : editing ? (
              "Save changes"
            ) : (
              "Create product"
            )}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={!!remove}
        title="Mark product unavailable?"
        body={`${remove?.name} will be marked unavailable. This API performs a soft delete and retains the product record.`}
        busy={busy}
        onClose={() => setRemove(null)}
        onConfirm={() => void del()}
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
