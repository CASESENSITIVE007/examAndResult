import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem, Table, TableHead,
  TableRow, TableCell, TableBody, TableContainer, Chip, Snackbar, Alert,
  CircularProgress, Divider, Grid, IconButton, Tooltip,
} from '@mui/material';
import PersonAddIcon  from '@mui/icons-material/PersonAdd';
import DeleteIcon     from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterList';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const SESSIONS  = ['2025-26', '2024-25', '2023-24'];

export default function AddStudent() {
  const { user } = useAuth();
  const isDeptAdmin = user?.role === 'dept_admin' || user?.role === 'office_staff';

  // ── dept_admin / office_staff context ─────────────────────────
  const [myDept, setMyDept] = useState(null); // { dept_code, dept_name, faculty_code, faculty_name }

  // ── form ───────────────────────────────────────────────────────
  const [form, setForm] = useState({
    enrollment_no: '', full_name: '',
    department: isDeptAdmin ? (user?.department ?? '') : '',
    course: '', current_semester: 1, session: '2025-26',
  });

  // ── data ───────────────────────────────────────────────────────
  const [students,      setStudents]      = useState([]);
  const [allDepts,      setAllDepts]      = useState([]);
  const [formCourses,   setFormCourses]   = useState([]);
  const [filterCourses, setFilterCourses] = useState([]);

  // ── filter state (only for non-dept_admin) ─────────────────────
  const [filterDept,   setFilterDept]   = useState('');
  const [filterSem,    setFilterSem]    = useState('');
  const [filterCourse, setFilterCourse] = useState('');

  // ── ui ─────────────────────────────────────────────────────────
  const [loading,  setLoading]  = useState(false);
  const [fetching, setFetching] = useState(true);
  const [snack,    setSnack]    = useState({ open: false, msg: '', sev: 'success' });

  // initial load
  useEffect(() => { loadBase(); }, []);

  // load courses whenever form.department changes
  useEffect(() => {
    if (!form.department) { setFormCourses([]); setForm(f => ({ ...f, course: '' })); return; }
    api.get(`/api/v1/admin/courses?dept_code=${form.department}`)
      .then(data => { setFormCourses(data); setForm(f => ({ ...f, course: '' })); })
      .catch(() => {});
  }, [form.department]);

  // load filter courses when filter dept changes (non-dept_admin only)
  useEffect(() => {
    setFilterCourse('');
    if (!filterDept) { setFilterCourses([]); return; }
    api.get(`/api/v1/admin/courses?dept_code=${filterDept}`)
      .then(setFilterCourses)
      .catch(() => {});
  }, [filterDept]);

  async function loadBase() {
    setFetching(true);
    try {
      const [d, s] = await Promise.all([
        api.get('/api/v1/admin/departments'),
        api.get('/api/v1/admin/students'),
      ]);
      setAllDepts(d);
      setStudents(s);

      // resolve dept_admin's own dept info (for display)
      if (isDeptAdmin && user?.department) {
        const mine = d.find(dep => dep.dept_code === user.department);
        setMyDept(mine ?? null);
      }
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally {
      setFetching(false);
    }
  }

  async function handleDelete(studentId) {
    if (!window.confirm('Remove this student? This cannot be undone.')) return;
    try {
      await api.delete(`/api/v1/admin/students/${studentId}`);
      setSnack({ open: true, msg: 'Student removed.', sev: 'info' });
      loadBase();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.enrollment_no || !form.full_name || !form.department) {
      setSnack({ open: true, msg: 'Enrollment No., Name and Department are required.', sev: 'warning' });
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/v1/admin/students', {
        ...form,
        current_semester: Number(form.current_semester),
      });
      setSnack({ open: true, msg: res.message, sev: 'success' });
      setForm(f => ({
        enrollment_no: '', full_name: '',
        department: isDeptAdmin ? f.department : '',
        course: '', current_semester: 1, session: f.session,
      }));
      loadBase();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally {
      setLoading(false);
    }
  }

  // for non-dept_admin: apply filter bar
  const filtered = isDeptAdmin
    ? students  // backend already scoped to their dept
    : students.filter(s => {
        if (filterDept   && s.department !== filterDept)                     return false;
        if (filterSem    && String(s.current_semester) !== String(filterSem)) return false;
        if (filterCourse && s.course !== filterCourse)                       return false;
        return true;
      });

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>Add Student</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isDeptAdmin
          ? `Registering students for ${myDept?.dept_name ?? user?.department}. Faculty and department are fixed to your account.`
          : 'Register a new student. Login credentials are auto-generated from the enrollment number.'}
      </Typography>

      {/* ── dept_admin — faculty + dept info banner ────────────── */}
      {isDeptAdmin && myDept && (
        <Paper variant="outlined" sx={{ p: 2, mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">Assigned to:</Typography>
          {myDept.faculty_code && (
            <Chip label={`Faculty: ${myDept.faculty_code} — ${myDept.faculty_name ?? ''}`}
              color="secondary" size="small" />
          )}
          <Chip label={`Dept: ${myDept.dept_code} — ${myDept.dept_name}`}
            color="primary" size="small" />
        </Paper>
      )}

      {/* ── Add form ──────────────────────────────────────────── */}
      <Paper sx={{ p: 3, mb: 4 }} component="form" onSubmit={handleSubmit}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>New Student Details</Typography>
        <Grid container spacing={2}>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth label="Enrollment No." placeholder="e.g. 22-MCA-11"
              value={form.enrollment_no}
              onChange={e => setForm(f => ({ ...f, enrollment_no: e.target.value.toUpperCase() }))}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth label="Full Name" placeholder="Student full name"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
            />
          </Grid>

          {/* Department — locked for dept_admin */}
          <Grid item xs={12} sm={4}>
            {isDeptAdmin ? (
              <TextField
                fullWidth label="Department" value={`${myDept?.dept_code ?? user?.department} — ${myDept?.dept_name ?? ''}`}
                InputProps={{ readOnly: true }}
                sx={{ '& .MuiInputBase-input': { color: 'text.secondary' } }}
              />
            ) : (
              <TextField
                select fullWidth label="Department"
                value={form.department}
                onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
              >
                {allDepts.length === 0
                  ? <MenuItem disabled>No departments — ask CoE to add</MenuItem>
                  : allDepts.map(d => (
                      <MenuItem key={d.dept_code} value={d.dept_code}>
                        {d.dept_code} — {d.dept_name}
                      </MenuItem>
                    ))
                }
              </TextField>
            )}
          </Grid>

          {/* Course — filtered by department */}
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth label="Course"
              value={form.course}
              onChange={e => setForm(f => ({ ...f, course: e.target.value }))}
              disabled={!form.department}
            >
              {!form.department
                ? <MenuItem disabled>Select a department first</MenuItem>
                : formCourses.length === 0
                  ? <MenuItem disabled>No courses for this department</MenuItem>
                  : formCourses.map(c => (
                      <MenuItem key={c.course_code} value={c.course_code}>{c.course_name}</MenuItem>
                    ))
              }
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth label="Semester"
              value={form.current_semester}
              onChange={e => setForm(f => ({ ...f, current_semester: e.target.value }))}
            >
              {SEMESTERS.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth label="Session"
              value={form.session}
              onChange={e => setForm(f => ({ ...f, session: e.target.value }))}
            >
              {SESSIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={8}>
            <Paper variant="outlined" sx={{ p: 1.5, height: '100%', display: 'flex', alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                Login username:{' '}
                <strong>{form.enrollment_no ? form.enrollment_no.toLowerCase().replace(/-/g, '') : '(auto)'}</strong>
                {' '}· Default password: <strong>student123</strong>
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Button
              type="submit" variant="contained"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <PersonAddIcon />}
              disabled={loading}
            >
              Add Student
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Divider sx={{ mb: 3 }} />

      {/* ── Filters (only for non-dept_admin) ─────────────────── */}
      {!isDeptAdmin && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <FilterListIcon fontSize="small" color="action" />
            <Typography variant="subtitle2" fontWeight={600}>Filter Students</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                select fullWidth size="small" label="Department"
                value={filterDept}
                onChange={e => { setFilterDept(e.target.value); setFilterCourse(''); }}
              >
                <MenuItem value="">All Departments</MenuItem>
                {allDepts.map(d => (
                  <MenuItem key={d.dept_code} value={d.dept_code}>{d.dept_name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select fullWidth size="small" label="Course"
                value={filterCourse}
                onChange={e => setFilterCourse(e.target.value)}
                disabled={!filterDept}
              >
                <MenuItem value="">All Courses</MenuItem>
                {filterCourses.map(c => (
                  <MenuItem key={c.course_code} value={c.course_code}>{c.course_name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select fullWidth size="small" label="Semester"
                value={filterSem}
                onChange={e => setFilterSem(e.target.value)}
              >
                <MenuItem value="">All Semesters</MenuItem>
                {SEMESTERS.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* dept_admin — semester-only filter ──────────────────────── */}
      {isDeptAdmin && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <FilterListIcon fontSize="small" color="action" />
            <Typography variant="subtitle2" fontWeight={600}>Filter by Semester</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                select fullWidth size="small" label="Semester"
                value={filterSem}
                onChange={e => setFilterSem(e.target.value)}
              >
                <MenuItem value="">All Semesters</MenuItem>
                {SEMESTERS.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* ── Student list ──────────────────────────────────────── */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
        Students ({
          isDeptAdmin
            ? filterSem
              ? filtered.filter(s => String(s.current_semester) === String(filterSem)).length
              : filtered.length
            : filtered.length
        }{!isDeptAdmin && filtered.length !== students.length ? ` of ${students.length}` : ''})
      </Typography>

      {fetching ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['#', 'Enrollment No.', 'Full Name', 'Login', 'Department', 'Course', 'Semester', 'Session', ''].map(h => (
                  <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {(isDeptAdmin && filterSem
                ? filtered.filter(s => String(s.current_semester) === String(filterSem))
                : filtered
              ).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    {students.length === 0 ? 'No students registered yet.' : 'No students match the selected filters.'}
                  </TableCell>
                </TableRow>
              ) : (isDeptAdmin && filterSem
                ? filtered.filter(s => String(s.current_semester) === String(filterSem))
                : filtered
              ).map((s, i) => (
                <TableRow key={s.student_id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell><Chip label={s.enrollment_no} size="small" variant="outlined" /></TableCell>
                  <TableCell>{s.full_name}</TableCell>
                  <TableCell>
                    <Chip
                      label={s.enrollment_no.toLowerCase().replace(/-/g, '')}
                      size="small" color="primary" variant="outlined"
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      pwd: student123
                    </Typography>
                  </TableCell>
                  <TableCell>{s.department}</TableCell>
                  <TableCell>{s.course || '—'}</TableCell>
                  <TableCell>Sem {s.current_semester}</TableCell>
                  <TableCell>{s.session}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Remove student">
                      <IconButton size="small" color="error" onClick={() => handleDelete(s.student_id)}>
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

      <Snackbar open={snack.open} autoHideDuration={5000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
