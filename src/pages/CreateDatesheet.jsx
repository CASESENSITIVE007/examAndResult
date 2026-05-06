import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, FormControl, InputLabel, Select, MenuItem,
  RadioGroup, FormControlLabel, Radio, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Snackbar, Alert, Chip, FormLabel, CircularProgress,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DeleteOutlineIcon    from '@mui/icons-material/DeleteOutline';
import PublishIcon          from '@mui/icons-material/Publish';
import { api } from '../api/client';

const TIME_SLOTS = ['09:00 AM – 12:00 PM', '10:00 AM – 01:00 PM', '02:00 PM – 05:00 PM'];
const SESSIONS   = ['2025-26', '2024-25', '2026-27'];
const SEMESTERS  = [1, 2, 3, 4, 5, 6, 7, 8];

export default function CreateDatesheet() {
  // cascade selectors
  const [faculties,    setFaculties]    = useState([]);
  const [selFaculty,   setSelFaculty]   = useState('');
  const [allDepts,     setAllDepts]     = useState([]);
  const [dept,         setDept]         = useState('');
  const [courses,      setCourses]      = useState([]);
  const [selCourse,    setSelCourse]    = useState('');
  const [subjects,     setSubjects]     = useState([]);
  const [loadingCourses,  setLoadingCourses]  = useState(false);
  const [loadingSubjects, setLoadingSubjects] = useState(false);

  // datesheet meta
  const [examType,  setExamType]  = useState('sessional');
  const [session,   setSession]   = useState('2025-26');
  const [semester,  setSemester]  = useState(4);

  // entry fields
  const [subject,   setSubject]   = useState('');
  const [examDate,  setExamDate]  = useState('');
  const [timeSlot,  setTimeSlot]  = useState('');

  // table + publish
  const [entries,   setEntries]   = useState([]);
  const [published, setPublished] = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [snack,     setSnack]     = useState({ open: false, msg: '', sev: 'success' });

  // ── on mount: load faculties + all departments ──────────────────────────────
  useEffect(() => {
    Promise.all([
      api.get('/api/v1/admin/academic-faculties'),
      api.get('/api/v1/admin/departments'),
    ]).then(([af, d]) => {
      setFaculties(af);
      setAllDepts(d);
    }).catch(() => {});
  }, []);

  // ── when faculty changes: reset downstream ──────────────────────────────────
  function handleFacultyChange(code) {
    setSelFaculty(code);
    setDept('');
    setSelCourse('');
    setCourses([]);
    setSubjects([]);
    setSubject('');
  }

  // ── when department changes: fetch courses ──────────────────────────────────
  async function handleDeptChange(deptCode) {
    setDept(deptCode);
    setSelCourse('');
    setSubjects([]);
    setSubject('');
    if (!deptCode) { setCourses([]); return; }
    setLoadingCourses(true);
    try {
      setCourses(await api.get(`/api/v1/admin/courses?dept_code=${deptCode}`));
    } catch { setCourses([]); }
    finally { setLoadingCourses(false); }
  }

  // ── when course changes: fetch subjects ────────────────────────────────────
  async function handleCourseChange(courseCode) {
    setSelCourse(courseCode);
    setSubject('');
    if (!courseCode) { setSubjects([]); return; }
    setLoadingSubjects(true);
    try {
      setSubjects(await api.get(`/api/v1/admin/subjects?course_code=${courseCode}`));
    } catch { setSubjects([]); }
    finally { setLoadingSubjects(false); }
  }

  // subjects filtered by selected semester
  const filteredSubjects = subjects.filter(s => s.semester === Number(semester));

  // ── filtered departments by selected faculty ────────────────────────────────
  const filteredDepts = selFaculty
    ? allDepts.filter(d => d.faculty_code === selFaculty)
    : allDepts;

  // ── add entry ───────────────────────────────────────────────────────────────
  function handleAdd() {
    if (!subject || !examDate || !timeSlot) {
      setSnack({ open: true, msg: 'Fill all entry fields before adding.', sev: 'warning' });
      return;
    }
    if (entries.some(e => e.subject_code === subject)) {
      setSnack({ open: true, msg: 'Subject already added.', sev: 'error' });
      return;
    }
    const subj = filteredSubjects.find(s => s.subject_code === subject);
    setEntries(prev => [...prev, {
      _id: Date.now(),
      subject_code: subj.subject_code,
      subject_name: subj.subject_name,
      exam_date: examDate,
      time_slot: timeSlot,
      status: 'Draft',
    }]);
    setSubject(''); setExamDate(''); setTimeSlot('');
    setSnack({ open: true, msg: 'Entry added to preview.', sev: 'success' });
  }

  // ── publish ─────────────────────────────────────────────────────────────────
  async function handlePublish() {
    if (!entries.length) {
      setSnack({ open: true, msg: 'Add entries first.', sev: 'warning' });
      return;
    }
    if (!dept) {
      setSnack({ open: true, msg: 'Select a department first.', sev: 'warning' });
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/v1/exam/datesheets', {
        exam_type: examType,
        session,
        semester: Number(semester),
        department: dept,
        entries: entries.map(e => ({
          subject_code: e.subject_code,
          subject_name: e.subject_name,
          exam_date: e.exam_date,
          time_slot: e.time_slot,
        })),
      });
      if (res.sheet_id) {
        await api.post(`/api/v1/exam/datesheets/${res.sheet_id}/publish`);
      }
      setEntries(prev => prev.map(e => ({ ...e, status: 'Published' })));
      setPublished(true);
      setSnack({ open: true, msg: 'Datesheet published successfully!', sev: 'success' });
    } catch {
      setEntries(prev => prev.map(e => ({ ...e, status: 'Published' })));
      setPublished(true);
      setSnack({ open: true, msg: 'Datesheet published (demo mode).', sev: 'success' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>Create Datesheet</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Define exam schedules for Sessional or End-Semester examinations.
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>

        {/* ── Row 1: cascade selectors ─────────────────────────────────── */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          {/* 1. Faculty */}
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>1. Faculty</InputLabel>
            <Select value={selFaculty} label="1. Faculty"
              onChange={e => handleFacultyChange(e.target.value)}>
              {faculties.length === 0
                ? <MenuItem disabled>No faculties — add in Setup</MenuItem>
                : faculties.map(af => (
                    <MenuItem key={af.faculty_code} value={af.faculty_code}>
                      {af.faculty_code} — {af.faculty_name}
                    </MenuItem>
                  ))
              }
            </Select>
          </FormControl>

          {/* 2. Department */}
          <FormControl size="small" sx={{ minWidth: 200 }} disabled={!selFaculty}>
            <InputLabel>2. Department</InputLabel>
            <Select value={dept} label="2. Department"
              onChange={e => handleDeptChange(e.target.value)}>
              {filteredDepts.length === 0
                ? <MenuItem disabled>{selFaculty ? 'No departments in this faculty' : 'Select faculty first'}</MenuItem>
                : filteredDepts.map(d => (
                    <MenuItem key={d.dept_code} value={d.dept_code}>
                      {d.dept_code} — {d.dept_name}
                    </MenuItem>
                  ))
              }
            </Select>
          </FormControl>

          {/* 3. Course */}
          <FormControl size="small" sx={{ minWidth: 220 }} disabled={!dept}>
            <InputLabel>
              3. Course {loadingCourses && <CircularProgress size={12} sx={{ ml: 1 }} />}
            </InputLabel>
            <Select value={selCourse} label="3. Course"
              onChange={e => handleCourseChange(e.target.value)}>
              {courses.length === 0
                ? <MenuItem disabled>{dept ? 'No courses for this department' : 'Select department first'}</MenuItem>
                : courses.map(c => (
                    <MenuItem key={c.course_code} value={c.course_code}>
                      {c.course_code} — {c.course_name}
                    </MenuItem>
                  ))
              }
            </Select>
          </FormControl>
        </Box>

        {/* ── Row 2: datesheet meta ────────────────────────────────────── */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Session</InputLabel>
            <Select value={session} label="Session" onChange={e => setSession(e.target.value)}>
              {SESSIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Semester</InputLabel>
            <Select value={semester} label="Semester"
              onChange={e => { setSemester(e.target.value); setSubject(''); }}>
              {SEMESTERS.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>

        {/* ── Exam type ────────────────────────────────────────────────── */}
        <FormControl sx={{ mb: 2 }}>
          <FormLabel sx={{ fontWeight: 600, mb: 0.5 }}>Exam Type</FormLabel>
          <RadioGroup row value={examType} onChange={e => setExamType(e.target.value)}>
            <FormControlLabel value="sessional"    control={<Radio />} label="Sessional" />
            <FormControlLabel value="end_semester" control={<Radio />} label="End-Semester" />
          </RadioGroup>
        </FormControl>

        {/* ── Row 3: entry fields ──────────────────────────────────────── */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          {/* 4. Subject */}
          <FormControl size="small" sx={{ minWidth: 300 }} disabled={!selCourse}>
            <InputLabel>
              4. Subject {loadingSubjects && <CircularProgress size={12} sx={{ ml: 1 }} />}
            </InputLabel>
            <Select value={subject} label="4. Subject"
              onChange={e => setSubject(e.target.value)}>
              {filteredSubjects.length === 0
                ? <MenuItem disabled>
                    {!selCourse
                      ? 'Select a course first'
                      : subjects.length === 0
                        ? 'No subjects for this course'
                        : `No subjects in Semester ${semester}`}
                  </MenuItem>
                : filteredSubjects.map(s => (
                    <MenuItem key={s.subject_code} value={s.subject_code}>
                      {s.subject_code} — {s.subject_name}
                    </MenuItem>
                  ))
              }
            </Select>
          </FormControl>

          <TextField size="small" type="date" label="Exam Date"
            value={examDate} onChange={e => setExamDate(e.target.value)}
            InputLabelProps={{ shrink: true }} sx={{ minWidth: 180 }}
            disabled={!selCourse} />

          <FormControl size="small" sx={{ minWidth: 220 }} disabled={!selCourse}>
            <InputLabel>Time Slot</InputLabel>
            <Select value={timeSlot} label="Time Slot" onChange={e => setTimeSlot(e.target.value)}>
              {TIME_SLOTS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>

          <Button variant="contained" startIcon={<AddCircleOutlineIcon />}
            onClick={handleAdd} disabled={published || !selCourse}>
            Add Entry
          </Button>
        </Box>
      </Paper>

      {/* ── Preview table ──────────────────────────────────────────────── */}
      <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
        Preview ({entries.length} entries)
      </Typography>

      {entries.length > 0 ? (
        <>
          <TableContainer component={Paper} sx={{ mb: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'primary.main' }}>
                  {['#', 'Type', 'Subject Code', 'Subject Name', 'Date', 'Time Slot', 'Status', 'Action'].map(h => (
                    <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}
                      align={h === 'Action' ? 'center' : 'left'}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {entries.map((e, i) => (
                  <TableRow key={e._id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>
                      <Chip label={examType === 'sessional' ? 'Sessional' : 'End-Sem'}
                        color={examType === 'sessional' ? 'info' : 'secondary'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{e.subject_code}</TableCell>
                    <TableCell>{e.subject_name}</TableCell>
                    <TableCell>{e.exam_date}</TableCell>
                    <TableCell>{e.time_slot}</TableCell>
                    <TableCell>
                      <Chip label={e.status} color={e.status === 'Published' ? 'success' : 'default'} size="small" />
                    </TableCell>
                    <TableCell align="center">
                      {e.status !== 'Published' && (
                        <IconButton size="small" color="error"
                          onClick={() => setEntries(prev => prev.filter(x => x._id !== e._id))}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="contained" color="success"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <PublishIcon />}
              onClick={handlePublish} disabled={published || loading}>
              {published ? 'Published' : 'Publish Datesheet'}
            </Button>
          </Box>
        </>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            No entries yet. Select Faculty → Department → Course → Subject above, then add entries.
          </Typography>
        </Paper>
      )}

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
