import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem, Table, TableHead,
  TableRow, TableCell, TableBody, TableContainer, Chip, Snackbar, Alert,
  CircularProgress, Divider, Grid,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

const emptyForm = { course_code: '', course_name: '', dept_code: '', semester: '', credits: 4 };

export default function ManageSubjects() {
  const { user } = useAuth();
  const [form, setForm]         = useState(emptyForm);
  const [courses, setCourses]   = useState([]);
  const [depts, setDepts]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [snack, setSnack]       = useState({ open: false, msg: '', sev: 'success' });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setFetching(true);
    try {
      const [d, c] = await Promise.all([
        api.get('/api/v1/admin/departments'),
        api.get('/api/v1/admin/courses'),
      ]);
      setDepts(d);
      setCourses(c);
      if (d.length && !form.dept_code) {
        setForm(f => ({ ...f, dept_code: d[0].dept_code }));
      }
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally {
      setFetching(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.course_code || !form.course_name || !form.dept_code || !form.semester) {
      setSnack({ open: true, msg: 'All fields are required.', sev: 'warning' });
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/v1/admin/courses', { ...form, semester: Number(form.semester), credits: Number(form.credits) });
      setSnack({ open: true, msg: 'Subject added successfully!', sev: 'success' });
      setForm(emptyForm);
      loadData();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally {
      setLoading(false);
    }
  }

  const myDeptCode = user?.department?.toUpperCase();
  const filtered   = courses.filter(c => !myDeptCode || c.dept_code === myDeptCode);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>Manage Subjects</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Add subjects for your department. These appear in datesheet creation.
      </Typography>

      {/* Add form */}
      <Paper sx={{ p: 3, mb: 4 }} component="form" onSubmit={handleSubmit}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Add New Subject</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth label="Subject Code" placeholder="e.g. MCA-401"
              value={form.course_code}
              onChange={e => setForm(f => ({ ...f, course_code: e.target.value.toUpperCase() }))}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth label="Subject Name" placeholder="e.g. Data Science"
              value={form.course_name}
              onChange={e => setForm(f => ({ ...f, course_name: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth label="Department"
              value={form.dept_code}
              onChange={e => setForm(f => ({ ...f, dept_code: e.target.value }))}
            >
              {depts.length === 0
                ? <MenuItem disabled>No departments yet — ask CoE to add</MenuItem>
                : depts.map(d => <MenuItem key={d.dept_code} value={d.dept_code}>{d.dept_code} — {d.dept_name}</MenuItem>)
              }
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth label="Semester"
              value={form.semester}
              onChange={e => setForm(f => ({ ...f, semester: e.target.value }))}
            >
              {SEMESTERS.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth type="number" label="Credits"
              value={form.credits}
              onChange={e => setForm(f => ({ ...f, credits: e.target.value }))}
              inputProps={{ min: 1, max: 6 }}
            />
          </Grid>
          <Grid item xs={12}>
            <Button
              type="submit" variant="contained" startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
              disabled={loading}
            >
              Add Subject
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Divider sx={{ mb: 3 }} />

      {/* Subject list */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
        Subjects ({filtered.length})
      </Typography>
      {fetching ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['#', 'Code', 'Subject Name', 'Department', 'Semester', 'Credits'].map(h => (
                  <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No subjects added yet.
                  </TableCell>
                </TableRow>
              ) : filtered.map((c, i) => (
                <TableRow key={c.course_id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell><Chip label={c.course_code} size="small" variant="outlined" /></TableCell>
                  <TableCell>{c.course_name}</TableCell>
                  <TableCell>{c.dept_code}</TableCell>
                  <TableCell>Sem {c.semester}</TableCell>
                  <TableCell>{c.credits}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}
