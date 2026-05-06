import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem, Table, TableHead,
  TableRow, TableCell, TableBody, TableContainer, Chip, Snackbar, Alert,
  CircularProgress, Grid, Tabs, Tab, Divider, IconButton, Tooltip,
} from '@mui/material';
import AddIcon    from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ApartmentIcon from '@mui/icons-material/Apartment';
import MenuBookIcon  from '@mui/icons-material/MenuBook';
import PersonIcon    from '@mui/icons-material/Person';
import SchoolIcon    from '@mui/icons-material/School';
import { api } from '../../api/client';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

function TabPanel({ value, index, children }) {
  return value === index ? <Box sx={{ pt: 3 }}>{children}</Box> : null;
}

// ── Departments Tab ──────────────────────────────────────────────────────────
function DepartmentsTab() {
  const [form, setForm] = useState({ faculty_code: '', dept_code: '', dept_name: '' });
  const [depts, setDepts] = useState([]);
  const [academicFaculties, setAcademicFaculties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [snack, setSnack] = useState({ open: false, msg: '', sev: 'success' });

  useEffect(() => { load(); }, []);

  async function load() {
    setFetching(true);
    try {
      const [af, d] = await Promise.all([
        api.get('/api/v1/admin/academic-faculties'),
        api.get('/api/v1/admin/departments'),
      ]);
      setAcademicFaculties(af);
      setDepts(d);
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
    finally { setFetching(false); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.faculty_code || !form.dept_code || !form.dept_name) {
      setSnack({ open: true, msg: 'Faculty, code and name are all required.', sev: 'warning' }); return;
    }
    setLoading(true);
    try {
      await api.post('/api/v1/admin/departments', form);
      setSnack({ open: true, msg: 'Department added!', sev: 'success' });
      setForm(f => ({ faculty_code: f.faculty_code, dept_code: '', dept_name: '' }));
      load();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally { setLoading(false); }
  }

  async function handleDelete(deptCode) {
    try {
      await api.delete(`/api/v1/admin/departments/${deptCode}`);
      setSnack({ open: true, msg: 'Department removed.', sev: 'info' });
      load();
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
  }

  return (
    <>
      <Paper sx={{ p: 3, mb: 3 }} component="form" onSubmit={handleSubmit}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Add Department</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <TextField select fullWidth label="1. Select Faculty"
              value={form.faculty_code}
              onChange={e => setForm(f => ({ ...f, faculty_code: e.target.value }))}>
              {academicFaculties.length === 0
                ? <MenuItem disabled>Add faculties first (Faculties tab)</MenuItem>
                : academicFaculties.map(af => (
                    <MenuItem key={af.faculty_code} value={af.faculty_code}>
                      {af.faculty_code} — {af.faculty_name}
                    </MenuItem>
                  ))
              }
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField fullWidth label="2. Dept Code" placeholder="e.g. MCA"
              value={form.dept_code}
              disabled={!form.faculty_code}
              onChange={e => setForm(f => ({ ...f, dept_code: e.target.value.toUpperCase() }))} />
          </Grid>
          <Grid item xs={12} sm={5}>
            <TextField fullWidth label="3. Department Name" placeholder="e.g. Master of Computer Applications"
              value={form.dept_name}
              disabled={!form.faculty_code}
              onChange={e => setForm(f => ({ ...f, dept_name: e.target.value }))} />
          </Grid>
          <Grid item xs={12} sm={2} sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <Button type="submit" variant="contained" fullWidth sx={{ height: 56 }}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
              disabled={loading || !form.faculty_code}>Add</Button>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Departments ({depts.length})</Typography>
      {fetching ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['#', 'Faculty', 'Dept Code', 'Department Name', 'Created By', ''].map(h => (
                  <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {depts.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>No departments yet.</TableCell></TableRow>
              ) : depts.map((d, i) => (
                <TableRow key={d.dept_id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>
                    {d.faculty_code
                      ? <Chip label={d.faculty_code} size="small" color="secondary" variant="outlined" />
                      : '—'}
                  </TableCell>
                  <TableCell><Chip label={d.dept_code} size="small" color="primary" variant="outlined" /></TableCell>
                  <TableCell>{d.dept_name}</TableCell>
                  <TableCell>{d.created_by_name || '—'}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Remove department">
                      <IconButton size="small" color="error" onClick={() => handleDelete(d.dept_code)}>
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
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

// ── Courses Tab ──────────────────────────────────────────────────────────────
function CoursesTab() {
  const [courseForm, setCourseForm] = useState({ faculty_code: '', dept_code: '', course_code: '', course_name: '' });
  const [subjForm,   setSubjForm]   = useState({ subject_code: '', subject_name: '', semester: '', credits: 4 });
  const [courses,    setCourses]    = useState([]);
  const [depts,      setDepts]      = useState([]);
  const [academicFaculties, setAcademicFaculties] = useState([]);
  const [subjects,   setSubjects]   = useState([]);
  const [selCourse,  setSelCourse]  = useState('');
  const [addingCourse, setAddingCourse] = useState(false);
  const [addingSubj,   setAddingSubj]   = useState(false);
  const [fetching,     setFetching]     = useState(true);
  const [snack, setSnack] = useState({ open: false, msg: '', sev: 'success' });

  useEffect(() => { loadBase(); }, []);
  useEffect(() => { if (selCourse) loadSubjects(selCourse); else setSubjects([]); }, [selCourse]);

  async function loadBase() {
    setFetching(true);
    try {
      const [af, d, c] = await Promise.all([
        api.get('/api/v1/admin/academic-faculties'),
        api.get('/api/v1/admin/departments'),
        api.get('/api/v1/admin/courses'),
      ]);
      setAcademicFaculties(af);
      setDepts(d);
      setCourses(c);
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
    finally { setFetching(false); }
  }

  async function loadSubjects(code) {
    try {
      setSubjects(await api.get(`/api/v1/admin/subjects?course_code=${code}`));
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
  }

  async function handleAddCourse(e) {
    e.preventDefault();
    if (!courseForm.faculty_code || !courseForm.dept_code || !courseForm.course_code || !courseForm.course_name) {
      setSnack({ open: true, msg: 'Faculty, department, code and name are all required.', sev: 'warning' }); return;
    }
    setAddingCourse(true);
    try {
      await api.post('/api/v1/admin/courses', {
        course_code: courseForm.course_code,
        course_name: courseForm.course_name,
        dept_code:   courseForm.dept_code,
      });
      setSnack({ open: true, msg: 'Course added!', sev: 'success' });
      setCourseForm(f => ({ ...f, course_code: '', course_name: '' }));
      loadBase();
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
    finally { setAddingCourse(false); }
  }

  async function handleAddSubject(e) {
    e.preventDefault();
    if (!subjForm.subject_code || !subjForm.subject_name || !subjForm.semester) {
      setSnack({ open: true, msg: 'All subject fields are required.', sev: 'warning' }); return;
    }
    setAddingSubj(true);
    try {
      await api.post('/api/v1/admin/subjects', {
        ...subjForm, course_code: selCourse,
        semester: Number(subjForm.semester), credits: Number(subjForm.credits),
      });
      setSnack({ open: true, msg: 'Subject added!', sev: 'success' });
      setSubjForm({ subject_code: '', subject_name: '', semester: '', credits: 4 });
      loadSubjects(selCourse);
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
    finally { setAddingSubj(false); }
  }

  async function handleRemoveCourse(courseId) {
    try {
      await api.delete(`/api/v1/admin/courses/${courseId}`);
      setSnack({ open: true, msg: 'Course removed.', sev: 'info' });
      setSelCourse('');
      loadBase();
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
  }

  async function handleRemoveSubject(subjectId) {
    try {
      await api.delete(`/api/v1/admin/subjects/${subjectId}`);
      setSnack({ open: true, msg: 'Subject removed.', sev: 'info' });
      loadSubjects(selCourse);
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
  }

  const filteredDepts = courseForm.faculty_code
    ? depts.filter(d => d.faculty_code === courseForm.faculty_code)
    : depts;

  return (
    <>
      {/* ── Add Course ─────────────────────────────────────────────────── */}
      <Paper sx={{ p: 3, mb: 2 }} component="form" onSubmit={handleAddCourse}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Add Course</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <TextField select fullWidth label="1. Select Faculty"
              value={courseForm.faculty_code}
              onChange={e => setCourseForm(f => ({ ...f, faculty_code: e.target.value, dept_code: '' }))}>
              {academicFaculties.length === 0
                ? <MenuItem disabled>Add faculties first</MenuItem>
                : academicFaculties.map(af => (
                    <MenuItem key={af.faculty_code} value={af.faculty_code}>
                      {af.faculty_code} — {af.faculty_name}
                    </MenuItem>
                  ))
              }
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField select fullWidth label="2. Select Department"
              value={courseForm.dept_code}
              disabled={!courseForm.faculty_code}
              onChange={e => setCourseForm(f => ({ ...f, dept_code: e.target.value }))}>
              {filteredDepts.length === 0
                ? <MenuItem disabled>{courseForm.faculty_code ? 'No departments in this faculty' : 'Select a faculty first'}</MenuItem>
                : filteredDepts.map(d => <MenuItem key={d.dept_code} value={d.dept_code}>{d.dept_code} — {d.dept_name}</MenuItem>)
              }
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField fullWidth label="3. Course Code" placeholder="e.g. MCA"
              value={courseForm.course_code}
              disabled={!courseForm.dept_code}
              onChange={e => setCourseForm(f => ({ ...f, course_code: e.target.value.toUpperCase() }))} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth label="4. Course Name" placeholder="e.g. Master of Computer Applications"
              value={courseForm.course_name}
              disabled={!courseForm.dept_code}
              onChange={e => setCourseForm(f => ({ ...f, course_name: e.target.value }))} />
          </Grid>
          <Grid item xs={12} sm={1} sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <Button type="submit" variant="contained" fullWidth sx={{ height: 56 }}
              startIcon={addingCourse ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
              disabled={addingCourse || !courseForm.dept_code}>Add</Button>
          </Grid>
        </Grid>
      </Paper>

      {/* ── Courses list ───────────────────────────────────────────────── */}
      <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Courses ({courses.length})</Typography>
      {fetching ? <CircularProgress /> : (
        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['#', 'Faculty', 'Code', 'Course Name', 'Department', ''].map(h => (
                  <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {courses.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>No courses yet.</TableCell></TableRow>
              ) : courses.map((c, i) => {
                const dept = depts.find(d => d.dept_code === c.dept_code);
                return (
                  <TableRow key={c.course_id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>
                      {dept?.faculty_code
                        ? <Chip label={dept.faculty_code} size="small" color="secondary" variant="outlined" />
                        : '—'}
                    </TableCell>
                    <TableCell><Chip label={c.course_code} size="small" color="primary" variant="outlined" /></TableCell>
                    <TableCell>{c.course_name}</TableCell>
                    <TableCell>{c.dept_code}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Remove course">
                        <IconButton size="small" color="error" onClick={() => handleRemoveCourse(c.course_id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Divider sx={{ mb: 3 }} />

      {/* ── Add Subject ────────────────────────────────────────────────── */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Subjects</Typography>

      <TextField
        select fullWidth label="Select Course to manage its subjects"
        value={selCourse}
        onChange={e => setSelCourse(e.target.value)}
        sx={{ mb: 3 }}
      >
        {courses.length === 0
          ? <MenuItem disabled>Add a course first</MenuItem>
          : courses.map(c => <MenuItem key={c.course_code} value={c.course_code}>{c.course_code} — {c.course_name}</MenuItem>)
        }
      </TextField>

      {selCourse && (
        <>
          <Paper sx={{ p: 3, mb: 2 }} component="form" onSubmit={handleAddSubject}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>
              Add Subject to <Chip label={selCourse} size="small" color="primary" />
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={3}>
                <TextField fullWidth label="Subject Code" placeholder="e.g. MCA-401"
                  value={subjForm.subject_code}
                  onChange={e => setSubjForm(f => ({ ...f, subject_code: e.target.value.toUpperCase() }))} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Subject Name" placeholder="e.g. Data Science"
                  value={subjForm.subject_name}
                  onChange={e => setSubjForm(f => ({ ...f, subject_name: e.target.value }))} />
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField select fullWidth label="Semester"
                  value={subjForm.semester}
                  onChange={e => setSubjForm(f => ({ ...f, semester: e.target.value }))}>
                  {SEMESTERS.map(s => <MenuItem key={s} value={s}>Sem {s}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={6} sm={2}>
                <TextField fullWidth type="number" label="Credits"
                  value={subjForm.credits}
                  onChange={e => setSubjForm(f => ({ ...f, credits: e.target.value }))}
                  inputProps={{ min: 1, max: 6 }} />
              </Grid>
              <Grid item xs={12} sm={1} sx={{ display: 'flex', alignItems: 'flex-start' }}>
                <Button type="submit" variant="contained" fullWidth sx={{ height: 56 }}
                  startIcon={addingSubj ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
                  disabled={addingSubj}>Add</Button>
              </Grid>
            </Grid>
          </Paper>

          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
            Subjects in {selCourse} ({subjects.length})
          </Typography>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'primary.main' }}>
                  {['#', 'Code', 'Subject Name', 'Semester', 'Credits', ''].map(h => (
                    <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {subjects.length === 0 ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>No subjects yet. Add one above.</TableCell></TableRow>
                ) : subjects.map((s, i) => (
                  <TableRow key={s.subject_id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell><Chip label={s.subject_code} size="small" variant="outlined" /></TableCell>
                    <TableCell>{s.subject_name}</TableCell>
                    <TableCell>Sem {s.semester}</TableCell>
                    <TableCell>{s.credits}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Remove subject">
                        <IconButton size="small" color="error" onClick={() => handleRemoveSubject(s.subject_id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

// ── Academic Faculties Tab ────────────────────────────────────────────────────
function AcademicFacultiesTab() {
  const [form, setForm]         = useState({ faculty_code: '', faculty_name: '' });
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [snack, setSnack]       = useState({ open: false, msg: '', sev: 'success' });

  useEffect(() => { load(); }, []);

  async function load() {
    setFetching(true);
    try { setFaculties(await api.get('/api/v1/admin/academic-faculties')); }
    catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
    finally { setFetching(false); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.faculty_code || !form.faculty_name) {
      setSnack({ open: true, msg: 'Both fields are required.', sev: 'warning' }); return;
    }
    setLoading(true);
    try {
      await api.post('/api/v1/admin/academic-faculties', form);
      setSnack({ open: true, msg: 'Faculty added!', sev: 'success' });
      setForm({ faculty_code: '', faculty_name: '' });
      load();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally { setLoading(false); }
  }

  async function handleDelete(facultyCode) {
    try {
      await api.delete(`/api/v1/admin/academic-faculties/${facultyCode}`);
      setSnack({ open: true, msg: 'Faculty removed.', sev: 'info' });
      load();
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
  }

  return (
    <>
      <Paper sx={{ p: 3, mb: 3 }} component="form" onSubmit={handleSubmit}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Add Faculty</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Academic faculties are top-level groupings (e.g. Science Faculty, Arts Faculty). Faculty members are assigned to one of these.
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth label="Faculty Code" placeholder="e.g. SCI"
              value={form.faculty_code}
              onChange={e => setForm(f => ({ ...f, faculty_code: e.target.value.toUpperCase() }))} />
          </Grid>
          <Grid item xs={12} sm={7}>
            <TextField fullWidth label="Faculty Name" placeholder="e.g. Faculty of Science"
              value={form.faculty_name}
              onChange={e => setForm(f => ({ ...f, faculty_name: e.target.value }))} />
          </Grid>
          <Grid item xs={12} sm={2} sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <Button type="submit" variant="contained" fullWidth sx={{ height: 56 }}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
              disabled={loading}>Add</Button>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Faculties ({faculties.length})</Typography>
      {fetching ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['#', 'Code', 'Faculty Name', 'Created By', ''].map(h => (
                  <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {faculties.length === 0 ? (
                <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>No faculties yet. Add one above (e.g. Science Faculty, Arts Faculty).</TableCell></TableRow>
              ) : faculties.map((f, i) => (
                <TableRow key={f.faculty_id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell><Chip label={f.faculty_code} size="small" color="primary" variant="outlined" /></TableCell>
                  <TableCell>{f.faculty_name}</TableCell>
                  <TableCell>{f.created_by_name || '—'}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Remove faculty">
                      <IconButton size="small" color="error" onClick={() => handleDelete(f.faculty_code)}>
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
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

// ── Faculty Members Tab ───────────────────────────────────────────────────────
function FacultyTab() {
  const [form, setForm]       = useState({ username: '', password: '', full_name: '', department: '', email: '', faculty_type: '' });
  const [faculty, setFaculty] = useState([]);
  const [depts, setDepts]     = useState([]);
  const [academicFaculties, setAcademicFaculties] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [snack, setSnack]       = useState({ open: false, msg: '', sev: 'success' });

  useEffect(() => { load(); }, []);

  async function load() {
    setFetching(true);
    try {
      const [d, f, af] = await Promise.all([
        api.get('/api/v1/admin/departments'),
        api.get('/api/v1/admin/faculty'),
        api.get('/api/v1/admin/academic-faculties'),
      ]);
      setDepts(d);
      setFaculty(f);
      setAcademicFaculties(af);
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
    finally { setFetching(false); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.username || !form.password || !form.full_name || !form.department) {
      setSnack({ open: true, msg: 'Username, password, name and department are required.', sev: 'warning' }); return;
    }
    setLoading(true);
    try {
      await api.post('/api/v1/admin/faculty', form);
      setSnack({ open: true, msg: 'Faculty member created!', sev: 'success' });
      setForm({ username: '', password: '', full_name: '', department: form.department, email: '', faculty_type: form.faculty_type });
      load();
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
    finally { setLoading(false); }
  }

  async function handleDelete(userId) {
    try {
      await api.delete(`/api/v1/admin/faculty/${userId}`);
      setSnack({ open: true, msg: 'Faculty removed.', sev: 'info' });
      load();
    } catch (e) { setSnack({ open: true, msg: e.message, sev: 'error' }); }
  }

  return (
    <>
      <Paper sx={{ p: 3, mb: 3 }} component="form" onSubmit={handleSubmit}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Add Faculty Member</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Full Name"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Email (optional)"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select fullWidth label="Academic Faculty"
              value={form.faculty_type}
              onChange={e => setForm(f => ({ ...f, faculty_type: e.target.value }))}>
              <MenuItem value="">— None —</MenuItem>
              {academicFaculties.length === 0
                ? <MenuItem disabled>Add faculties first (Faculties tab)</MenuItem>
                : academicFaculties.map(af => (
                    <MenuItem key={af.faculty_code} value={af.faculty_code}>
                      {af.faculty_code} — {af.faculty_name}
                    </MenuItem>
                  ))
              }
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select fullWidth label="Department"
              value={form.department}
              onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
              {depts.length === 0
                ? <MenuItem disabled>Add departments first</MenuItem>
                : depts.map(d => <MenuItem key={d.dept_code} value={d.dept_code}>{d.dept_code} — {d.dept_name}</MenuItem>)
              }
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Username (login)"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Password" type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </Grid>
          <Grid item xs={12}>
            <Button type="submit" variant="contained"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
              disabled={loading}>Add Faculty Member</Button>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Faculty Members ({faculty.length})</Typography>
      {fetching ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['#', 'Name', 'Username', 'Email', 'Faculty', 'Department', ''].map(h => (
                  <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {faculty.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>No faculty members added yet.</TableCell></TableRow>
              ) : faculty.map((f, i) => (
                <TableRow key={f.user_id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>{f.full_name}</TableCell>
                  <TableCell><Chip label={f.username} size="small" variant="outlined" /></TableCell>
                  <TableCell>{f.email || '—'}</TableCell>
                  <TableCell>{f.faculty_type ? <Chip label={f.faculty_type} size="small" color="secondary" variant="outlined" /> : '—'}</TableCell>
                  <TableCell>{f.department}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Remove faculty member">
                      <IconButton size="small" color="error" onClick={() => handleDelete(f.user_id)}>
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
      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function ManageSetup() {
  const [tab, setTab] = useState(0);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>System Setup</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Manage departments, courses, and faculty. Set up the hierarchy before datesheets are created.
      </Typography>

      <Paper sx={{ mb: 1 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth">
          <Tab icon={<ApartmentIcon />} iconPosition="start" label="Departments" />
          <Tab icon={<MenuBookIcon />}  iconPosition="start" label="Courses" />
          <Tab icon={<SchoolIcon />}    iconPosition="start" label="Faculties" />
          <Tab icon={<PersonIcon />}    iconPosition="start" label="Faculty Members" />
        </Tabs>
      </Paper>

      <TabPanel value={tab} index={0}><DepartmentsTab /></TabPanel>
      <TabPanel value={tab} index={1}><CoursesTab /></TabPanel>
      <TabPanel value={tab} index={2}><AcademicFacultiesTab /></TabPanel>
      <TabPanel value={tab} index={3}><FacultyTab /></TabPanel>
    </Box>
  );
}
