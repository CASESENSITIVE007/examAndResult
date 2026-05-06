import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Grid, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, CircularProgress, Snackbar, Alert, Divider,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import SendIcon from '@mui/icons-material/Send';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { api } from '../api/client';

const SESSIONS   = ['2025-26', '2024-25', '2023-24'];
const SEMESTERS  = [1, 2, 3, 4, 5, 6, 7, 8];
const EXAM_TYPES = [
  { value: 'sessional',    label: 'Sessional (Max 40)',    max: 40 },
  { value: 'end_semester', label: 'End Semester (Max 60)', max: 60 },
];

export default function FacultyMarksUpload() {
  // ── cascading selection ────────────────────────────────────────
  const [session,    setSession]    = useState('');
  const [facCode,    setFacCode]    = useState('');
  const [deptCode,   setDeptCode]   = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [semester,   setSemester]   = useState('');
  const [examType,   setExamType]   = useState('');
  const [entryId,    setEntryId]    = useState('');

  // ── loaded data ────────────────────────────────────────────────
  const [faculties,  setFaculties]  = useState([]);
  const [allDepts,   setAllDepts]   = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [entries,    setEntries]    = useState([]);
  const [students,   setStudents]   = useState([]);
  const [marks,      setMarks]      = useState({});

  // ── subject status (both exam types) ──────────────────────────
  const [subjectStatus,    setSubjectStatus]    = useState(null);
  const [loadingStatus,    setLoadingStatus]    = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  // ── ui state ───────────────────────────────────────────────────
  const [loadingEntries,  setLoadingEntries]  = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitting,      setSubmitting]      = useState(false);
  const [snack,           setSnack]           = useState({ open: false, msg: '', sev: 'success' });

  // load lookup data once
  useEffect(() => {
    Promise.all([
      api.get('/api/v1/admin/academic-faculties'),
      api.get('/api/v1/admin/departments'),
      api.get('/api/v1/admin/courses'),
    ])
      .then(([af, d, c]) => { setFaculties(af); setAllDepts(d); setAllCourses(c); })
      .catch(() => {});
  }, []);

  const filteredDepts   = allDepts.filter(d => !facCode   || d.faculty_code === facCode);
  const filteredCourses = allCourses.filter(c => !deptCode || c.dept_code   === deptCode);

  // ── cascading reset helpers ────────────────────────────────────
  function pickSession(val)  { setSession(val);    setFacCode('');    setDeptCode(''); setCourseCode(''); setSemester(''); setExamType(''); resetSheet(); }
  function pickFaculty(val)  { setFacCode(val);    setDeptCode('');   setCourseCode(''); setSemester(''); setExamType(''); resetSheet(); }
  function pickDept(val)     { setDeptCode(val);   setCourseCode(''); setSemester('');  setExamType('');  resetSheet(); }
  function pickCourse(val)   { setCourseCode(val); setSemester('');   setExamType('');  resetSheet(); }
  function pickSemester(val) { setSemester(val);   setExamType('');   resetSheet(); }

  function resetSheet() {
    setEntries([]); setStudents([]); setMarks({});
    setEntryId(''); setSubjectStatus(null);
  }

  async function loadSheet(sess, dept, sem, et) {
    if (!sess || !dept || !sem || !et) return;
    setLoadingEntries(true);
    setLoadingStudents(true);
    setEntries([]); setStudents([]); setMarks({});
    setEntryId(''); setSubjectStatus(null);

    try {
      const sheets = await api.get('/api/v1/exam/datesheets');
      const match  = sheets.find(
        s => s.session === sess && s.department === dept &&
             s.semester === Number(sem) && s.exam_type === et
      );
      setEntries(match?.entries ?? []);
    } catch {
      setEntries([]);
    } finally {
      setLoadingEntries(false);
    }

    try {
      const studs = await api.get('/api/v1/users/students', {
        department: dept, semester: Number(sem), course: courseCode,
      });
      setStudents(studs ?? []);
    } catch {
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  }

  function handleExamType(val) {
    setExamType(val);
    resetSheet();
    loadSheet(session, deptCode, semester, val);
  }

  // ── load subject status (called from event handlers, never from effects) ─
  async function loadSubjectStatus(subjectCode) {
    if (!subjectCode || !session || !semester) {
      setSubjectStatus(null);
      return;
    }
    setLoadingStatus(true);
    try {
      const status = await api.get('/api/v1/exam/marks/status', {
        subject_code: subjectCode, session, semester: Number(semester),
      });
      setSubjectStatus(status);
    } catch {
      setSubjectStatus(null);
    } finally {
      setLoadingStatus(false);
    }
  }

  function handleEntryChange(val) {
    setEntryId(val);
    const entry = entries.find(e => e.entry_id === Number(val));
    loadSubjectStatus(entry?.subject_code ?? null);
  }

  // ── mark entry ─────────────────────────────────────────────────
  function handleMarkChange(studentId, value) {
    const max = EXAM_TYPES.find(e => e.value === examType)?.max ?? 100;
    const num = value === '' ? '' : Math.max(0, Math.min(max, Number(value)));
    setMarks(prev => ({ ...prev, [studentId]: num }));
  }

  // ── save marks ─────────────────────────────────────────────────
  async function handleSave() {
    if (!entryId) {
      setSnack({ open: true, msg: 'Please select a subject.', sev: 'warning' });
      return;
    }
    const marksList = students
      .filter(s => marks[s.student_id] !== '' && marks[s.student_id] !== undefined)
      .map(s => ({ student_id: s.student_id, raw_marks: Number(marks[s.student_id]) }));

    if (!marksList.length) {
      setSnack({ open: true, msg: "Enter at least one student's marks.", sev: 'warning' });
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/v1/exam/marks', {
        exam_entry_id: Number(entryId),
        exam_type:     examType,
        session,
        semester:      Number(semester),
        marks_list:    marksList,
      });
      setSnack({ open: true, msg: 'Marks saved successfully!', sev: 'success' });
      const entry = entries.find(e => e.entry_id === Number(entryId));
      if (entry?.subject_code) loadSubjectStatus(entry.subject_code);
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  // ── submit both types for office review ───────────────────────
  async function handleSubmitForReview() {
    const entry = entries.find(e => e.entry_id === Number(entryId));
    if (!entry?.subject_code) return;
    setSubmittingReview(true);
    try {
      const res = await api.post('/api/v1/exam/marks/submit-for-review', {
        subject_code: entry.subject_code,
        session,
        semester: Number(semester),
      });
      setSnack({ open: true, msg: res.message || 'Submitted for review!', sev: 'success' });
      loadSubjectStatus(entry.subject_code);
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: 'error' });
    } finally {
      setSubmittingReview(false);
    }
  }

  // ── derived ────────────────────────────────────────────────────
  const maxMarks      = EXAM_TYPES.find(e => e.value === examType)?.max ?? 100;
  const selectedEntry = entries.find(e => e.entry_id === Number(entryId));
  const allFiltersSet = session && facCode && deptCode && courseCode && semester && examType;

  const currentTypeStatus = subjectStatus?.[examType];
  const alreadyVerified   = currentTypeStatus?.verified  ?? false;
  const alreadySubmitted  = currentTypeStatus?.submitted ?? false;

  const bothSaved = subjectStatus &&
    subjectStatus.sessional.count > 0 &&
    subjectStatus.end_semester.count > 0;
  const eitherSubmitted = subjectStatus &&
    (subjectStatus.sessional.submitted || subjectStatus.end_semester.submitted);
  const canSubmitReview = bothSaved && !eitherSubmitted;

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>Faculty Marks Upload</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Save sessional marks first, then end-semester marks. Once both are saved, use
        &nbsp;<strong>Submit Both for Review</strong> to send them to the examination office.
      </Typography>

      {/* ── Filter bar ──────────────────────────────────────────── */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField select fullWidth size="small" label="1. Session"
              value={session} onChange={e => pickSession(e.target.value)}>
              <MenuItem value="">Select Session</MenuItem>
              {SESSIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField select fullWidth size="small" label="2. Faculty"
              value={facCode} disabled={!session}
              onChange={e => pickFaculty(e.target.value)}>
              <MenuItem value="">Select Faculty</MenuItem>
              {faculties.map(f => (
                <MenuItem key={f.faculty_code} value={f.faculty_code}>
                  {f.faculty_code} — {f.faculty_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField select fullWidth size="small" label="3. Department"
              value={deptCode} disabled={!facCode}
              onChange={e => pickDept(e.target.value)}>
              <MenuItem value="">Select Department</MenuItem>
              {filteredDepts.map(d => (
                <MenuItem key={d.dept_code} value={d.dept_code}>
                  {d.dept_code} — {d.dept_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField select fullWidth size="small" label="4. Course"
              value={courseCode} disabled={!deptCode}
              onChange={e => pickCourse(e.target.value)}>
              <MenuItem value="">Select Course</MenuItem>
              {filteredCourses.map(c => (
                <MenuItem key={c.course_code} value={c.course_code}>
                  {c.course_code} — {c.course_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField select fullWidth size="small" label="5. Semester"
              value={semester} disabled={!courseCode}
              onChange={e => pickSemester(e.target.value)}>
              <MenuItem value="">Select Semester</MenuItem>
              {SEMESTERS.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField select fullWidth size="small" label="6. Exam Type"
              value={examType} disabled={!semester}
              onChange={e => handleExamType(e.target.value)}>
              <MenuItem value="">Select Exam Type</MenuItem>
              {EXAM_TYPES.map(et => (
                <MenuItem key={et.value} value={et.value}>{et.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* ── Subject picker ───────────────────────────────────────── */}
      {allFiltersSet && (
        <Paper sx={{ p: 3, mb: 3 }}>
          {loadingEntries ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">Loading subjects…</Typography>
            </Box>
          ) : entries.length === 0 ? (
            <Alert severity="info">
              No datesheet found for {deptCode} · Semester {semester} · {session} · {examType.replace('_', ' ')}.
              Ask the Department Admin to create one first.
            </Alert>
          ) : (
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={8} md={6}>
                <TextField select fullWidth size="small" label="7. Select Subject"
                  value={entryId} onChange={e => handleEntryChange(e.target.value)}>
                  <MenuItem value="">— Choose a subject —</MenuItem>
                  {entries.map(e => (
                    <MenuItem key={e.entry_id} value={e.entry_id}>
                      {e.subject_code} — {e.subject_name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              {selectedEntry && (
                <Grid item xs={12} sm={4}>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip label={`Date: ${selectedEntry.exam_date}`} size="small" variant="outlined" />
                    <Chip label={selectedEntry.time_slot}             size="small" variant="outlined" />
                    <Chip label={`Max: ${maxMarks}`}                  size="small" color="primary" variant="outlined" />
                  </Box>
                </Grid>
              )}
            </Grid>
          )}
        </Paper>
      )}

      {/* ── Submission status panel ──────────────────────────────── */}
      {selectedEntry && (
        <Paper sx={{ p: 2, mb: 3, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="subtitle2" fontWeight={700}>
              Submission Status — {selectedEntry.subject_code}
            </Typography>
            {loadingStatus && <CircularProgress size={16} />}
          </Box>

          <Grid container spacing={2} alignItems="center">
            {EXAM_TYPES.map(et => {
              const st = subjectStatus?.[et.value];
              const saved     = (st?.count ?? 0) > 0;
              const submitted = st?.submitted ?? false;
              const verified  = st?.verified  ?? false;

              let chipLabel = 'Not saved yet';
              let chipColor = 'default';
              if (verified)        { chipLabel = 'Verified';                chipColor = 'success'; }
              else if (submitted)  { chipLabel = 'Awaiting office review';  chipColor = 'warning'; }
              else if (saved)      { chipLabel = `Saved — ${st.count} students`; chipColor = 'info'; }

              return (
                <Grid item xs={12} sm={6} key={et.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
                      {et.label}:
                    </Typography>
                    <Chip label={chipLabel} size="small" color={chipColor} />
                  </Box>
                </Grid>
              );
            })}

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="small"
                  startIcon={
                    submittingReview
                      ? <CircularProgress size={14} color="inherit" />
                      : <SendIcon fontSize="small" />
                  }
                  onClick={handleSubmitForReview}
                  disabled={!canSubmitReview || submittingReview}
                >
                  Submit Both for Office Review
                </Button>

                {eitherSubmitted && !subjectStatus?.sessional?.verified && !subjectStatus?.end_semester?.verified && (
                  <Typography variant="caption" color="warning.main" fontWeight={600}>
                    Already submitted — awaiting office verification.
                  </Typography>
                )}
                {!bothSaved && subjectStatus && (
                  <Typography variant="caption" color="text.secondary">
                    Save both sessional and end-semester marks to enable submission.
                  </Typography>
                )}
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* ── Marks entry table ────────────────────────────────────── */}
      {entryId ? (
        <>
          {alreadyVerified && (
            <Alert severity="success" sx={{ mb: 2 }} icon={<CheckCircleOutlineIcon />}>
              These marks have been verified by the examination office and cannot be changed.
            </Alert>
          )}
          {alreadySubmitted && !alreadyVerified && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              These marks are submitted for review. Re-saving will reset the submission and require you to submit again.
            </Alert>
          )}

          <Paper sx={{ mb: 2, overflow: 'hidden' }}>
            <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={600}>
                Enter Marks — {selectedEntry?.subject_code} · {selectedEntry?.subject_name}
              </Typography>
              {loadingStudents
                ? <CircularProgress size={20} />
                : <Chip label={`${students.length} students`} size="small" color="primary" />
              }
            </Box>
            <Divider />

            {loadingStudents ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                <CircularProgress />
              </Box>
            ) : students.length === 0 ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  No students found for {deptCode} · {courseCode} · Semester {semester}.
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'primary.main' }}>
                      {['#', 'Enrollment No.', 'Student Name', `Raw Marks (0–${maxMarks})`].map(h => (
                        <TableCell key={h} sx={{ color: '#fff', fontWeight: 700 }}
                          align={h.startsWith('Raw') ? 'center' : 'left'}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.map((stu, idx) => (
                      <TableRow key={stu.student_id} hover>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>
                          <Chip label={stu.enrollment_no} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>{stu.full_name}</TableCell>
                        <TableCell align="center">
                          <TextField
                            type="number" size="small"
                            placeholder={`0–${maxMarks}`}
                            value={marks[stu.student_id] ?? ''}
                            onChange={e => handleMarkChange(stu.student_id, e.target.value)}
                            disabled={alreadyVerified}
                            inputProps={{ min: 0, max: maxMarks, style: { textAlign: 'center' } }}
                            sx={{ width: 110 }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>

          {students.length > 0 && !alreadyVerified && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                onClick={handleSave}
                disabled={submitting}
              >
                Save Marks
              </Button>
            </Box>
          )}
        </>
      ) : (
        !allFiltersSet && (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">
              Complete all 6 filters above to load subjects and student list.
            </Typography>
          </Paper>
        )
      )}

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
