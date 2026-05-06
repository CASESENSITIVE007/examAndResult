import { useState, useEffect } from "react";
import {
  Box, Typography, Paper, Grid, TextField, MenuItem, Button,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer,
  Chip, IconButton, Tooltip, CircularProgress, Alert, Snackbar,
  Divider,
} from "@mui/material";
import AddIcon    from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { api } from "../../api/client";

const ROLE_OPTIONS = [
  { value: "office_staff", label: "Office Staff" },
  { value: "dept_admin",   label: "Department Admin" },
];

const ROLE_COLOR = { office_staff: "info", dept_admin: "secondary" };

const emptyForm = { username: "", password: "", full_name: "", email: "", role: "office_staff", faculty_code: "", department: "" };

export default function ManageStaff() {
  const [faculties,   setFaculties]   = useState([]);
  const [allDepts,    setAllDepts]    = useState([]);
  const [staffList,   setStaffList]   = useState([]);

  const [form,        setForm]        = useState(emptyForm);
  const [filterFac,   setFilterFac]   = useState("");
  const [filterDept,  setFilterDept]  = useState("");

  const [loading,     setLoading]     = useState(false);
  const [fetching,    setFetching]    = useState(true);
  const [snack,       setSnack]       = useState({ open: false, msg: "", sev: "success" });

  useEffect(() => { loadBase(); }, []);

  async function loadBase() {
    setFetching(true);
    try {
      const [af, d] = await Promise.all([
        api.get("/api/v1/admin/academic-faculties"),
        api.get("/api/v1/admin/departments"),
      ]);
      setFaculties(af);
      setAllDepts(d);
      await loadStaff();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: "error" });
    } finally {
      setFetching(false);
    }
  }

  async function loadStaff(faculty_code = filterFac, dept_code = filterDept) {
    try {
      const params = {};
      if (faculty_code) params.faculty_code = faculty_code;
      if (dept_code)    params.dept_code    = dept_code;
      setStaffList(await api.get("/api/v1/admin/staff", params));
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: "error" });
    }
  }

  // Filter-bar department list filtered by selected filter faculty
  const filterDepts = allDepts.filter((d) => !filterFac || d.faculty_code === filterFac);
  // Form department list filtered by form's faculty_code
  const formDepts   = allDepts.filter((d) => !form.faculty_code || d.faculty_code === form.faculty_code);

  function handleFilterFaculty(val) {
    setFilterFac(val);
    setFilterDept("");
    loadStaff(val, "");
  }

  function handleFilterDept(val) {
    setFilterDept(val);
    loadStaff(filterFac, val);
  }

  function handleFormFaculty(val) {
    setForm((f) => ({ ...f, faculty_code: val, department: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.username || !form.password || !form.full_name || !form.department || !form.role) {
      setSnack({ open: true, msg: "All fields except email are required.", sev: "warning" });
      return;
    }
    setLoading(true);
    try {
      const { faculty_code: _fc, ...payload } = form;
      await api.post("/api/v1/admin/staff", payload);
      setSnack({ open: true, msg: "Staff account created successfully!", sev: "success" });
      setForm(emptyForm);
      await loadStaff();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: "error" });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(userId, name) {
    if (!window.confirm(`Remove "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/api/v1/admin/staff/${userId}`);
      setSnack({ open: true, msg: "Staff member removed.", sev: "info" });
      await loadStaff();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: "error" });
    }
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={1}>Manage Staff Accounts</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Add or remove Office Staff and Department Admin accounts. Select Faculty then Department to filter.
      </Typography>

      {/* ── Add Staff Form ───────────────────────────────────────────── */}
      <Paper sx={{ p: 3, mb: 4 }} component="form" onSubmit={handleSubmit}>
        <Typography variant="subtitle1" fontWeight={600} mb={2}>Add New Staff Account</Typography>
        <Grid container spacing={2}>

          {/* Row 1 — identity */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth label="Full Name" placeholder="e.g. Rahul Sharma"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth label="Username" placeholder="e.g. rahul.sharma"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth label="Password" type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </Grid>

          {/* Row 2 — assignment */}
          <Grid item xs={12} sm={3}>
            <TextField
              select fullWidth label="Role"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            >
              {ROLE_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              select fullWidth label="Faculty"
              value={form.faculty_code}
              onChange={(e) => handleFormFaculty(e.target.value)}
            >
              <MenuItem value="">Select Faculty</MenuItem>
              {faculties.map((f) => (
                <MenuItem key={f.faculty_code} value={f.faculty_code}>
                  {f.faculty_code} — {f.faculty_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              select fullWidth label="Department"
              value={form.department}
              disabled={!form.faculty_code}
              onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
            >
              <MenuItem value="">Select Department</MenuItem>
              {formDepts.map((d) => (
                <MenuItem key={d.dept_code} value={d.dept_code}>
                  {d.dept_code} — {d.dept_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth label="Email (optional)" type="email" placeholder="e.g. rahul@uni.edu"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </Grid>

          <Grid item xs={12}>
            <Button
              type="submit" variant="contained"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
              disabled={loading}
            >
              Create Account
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Divider sx={{ mb: 3 }} />

      {/* ── Filter Bar ──────────────────────────────────────────────── */}
      <Typography variant="subtitle1" fontWeight={600} mb={2}>Staff List</Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth size="small" label="Filter by Faculty"
              value={filterFac}
              onChange={(e) => handleFilterFaculty(e.target.value)}
            >
              <MenuItem value="">All Faculties</MenuItem>
              {faculties.map((f) => (
                <MenuItem key={f.faculty_code} value={f.faculty_code}>
                  {f.faculty_code} — {f.faculty_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth size="small" label="Filter by Department"
              value={filterDept}
              disabled={!filterFac}
              onChange={(e) => handleFilterDept(e.target.value)}
            >
              <MenuItem value="">All Departments</MenuItem>
              {filterDepts.map((d) => (
                <MenuItem key={d.dept_code} value={d.dept_code}>
                  {d.dept_code} — {d.dept_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button
              variant="outlined" size="medium"
              onClick={() => { setFilterFac(""); setFilterDept(""); loadStaff("", ""); }}
            >
              Clear Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* ── Staff Table ──────────────────────────────────────────────── */}
      {fetching ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "primary.main" }}>
                {["#", "Name", "Username", "Role", "Faculty", "Department", "Email", ""].map((h) => (
                  <TableCell key={h} sx={{ color: "#fff", fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {staffList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4, color: "text.secondary" }}>
                    No staff accounts found.
                  </TableCell>
                </TableRow>
              ) : staffList.map((s, i) => (
                <TableRow key={s.user_id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>{s.full_name}</TableCell>
                  <TableCell>
                    <Chip label={s.username} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={s.role === "office_staff" ? "Office Staff" : "Dept Admin"}
                      color={ROLE_COLOR[s.role] ?? "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {s.faculty_code
                      ? <Chip label={s.faculty_code} size="small" color="secondary" variant="outlined" />
                      : "—"}
                  </TableCell>
                  <TableCell>{s.department || "—"}</TableCell>
                  <TableCell>{s.email || "—"}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Remove account">
                      <IconButton
                        size="small" color="error"
                        onClick={() => handleDelete(s.user_id, s.full_name)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack((s) => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
