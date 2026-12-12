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
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import EditRounded from "@mui/icons-material/EditRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import { categoriesApi } from "../../services/categories";
import type { Category } from "../../types/catalog";
import { errorMessage } from "../../utils/errors";
import ConfirmDialog from "../../components/common/ConfirmDialog";
export default function CategoriesPage() {
  const [rows, setRows] = useState<Category[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [editing, setEditing] = useState<Category | null>(null),
    [dialog, setDialog] = useState(false),
    [busy, setBusy] = useState(false),
    [remove, setRemove] = useState<Category | null>(null),
    [name, setName] = useState(""),
    [description, setDescription] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRows(await categoriesApi.list());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const open = (item?: Category) => {
    setEditing(item || null);
    setName(item?.name || "");
    setDescription(item?.description || "");
    setDialog(true);
  };
  const save = async () => {
    setBusy(true);
    try {
      if (editing)
        await categoriesApi.update(editing._id, { name, description });
      else await categoriesApi.create({ name, description });
      setDialog(false);
      setNotice(editing ? "Category updated" : "Category created");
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
      await categoriesApi.remove(remove._id);
      setRemove(null);
      setNotice("Category deactivated");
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
          <Typography variant="h4">Categories</Typography>
          <Typography color="text.secondary">
            Organize the products on your menu.
          </Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => open()}
        >
          Add category
        </Button>
      </Stack>
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" onClick={load}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Menu categories
          </Typography>
          {loading ? (
            <div className="state-box">
              <CircularProgress />
            </div>
          ) : rows.length === 0 ? (
            <div className="state-box">
              <Typography color="text.secondary">
                No categories yet. Add a category to start organizing products.
              </Typography>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>CATEGORY</th>
                    <th>DESCRIPTION</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row._id}>
                      <td>
                        <b>{row.name}</b>
                      </td>
                      <td>{row.description || "—"}</td>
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
        <DialogTitle>{editing ? "Edit category" : "Add category"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              required
              label="Category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            <TextField
              label="Description"
              multiline
              minRows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={busy || !name.trim()}
            onClick={() => void save()}
          >
            {busy ? (
              <CircularProgress size={20} />
            ) : editing ? (
              "Save changes"
            ) : (
              "Create category"
            )}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={!!remove}
        title="Deactivate category?"
        body={`${remove?.name} will no longer appear in the active category list.`}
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
