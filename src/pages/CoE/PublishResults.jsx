import { useState, useEffect } from "react";
import {
  Box, Typography, Paper, Grid, TextField, MenuItem, Button,
  Alert, Snackbar, CircularProgress, Stepper, Step, StepLabel,
  List, ListItem, ListItemIcon, ListItemText, Divider,
  Table, TableHead, TableBody, TableRow, TableCell, Chip,
} from "@mui/material";
import {
  PublishOutlined, CheckCircleOutline, WarningAmberOutlined,
} from "@mui/icons-material";
import { api } from "../../api/client";

const SESSIONS  = ["2025-26", "2024-25", "2023-24"];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const STEPS     = ["Configure", "Pre-check", "Publish"];

export default function PublishResults() {
  const [step, setStep]   = useState(0);
  const [form, setForm]   = useState({ session: "2025-26", semester: 4, department: "" });
  const [depts, setDepts] = useState([]);
  const [checks, setChecks] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", sev: "success" });
  const [publishedResults, setPublishedResults] = useState([]);
  const [resultsLoading, setResultsLoading]     = useState(false);

  useEffect(() => {
    api.get("/api/v1/admin/departments")
      .then(data => {
        setDepts(data);
        if (data.length > 0) setForm(f => ({ ...f, department: data[0].dept_code }));
      })
      .catch(() => {});
  }, []);

  async function runPreCheck() {
    setLoading(true);
    try {
      const [pending, sessMarks, endMarks] = await Promise.all([
        api.get("/api/v1/exam/marks/pending").catch(() => []),
        api.get("/api/v1/exam/marks", { session: form.session, semester: form.semester, exam_type: "sessional" }).catch(() => []),
        api.get("/api/v1/exam/marks", { session: form.session, semester: form.semester, exam_type: "end_semester" }).catch(() => []),
      ]);
      const noPending = Array.isArray(pending)   && pending.length === 0;
      const hasSess   = Array.isArray(sessMarks) && sessMarks.length > 0;
      const hasEnd    = Array.isArray(endMarks)  && endMarks.length > 0;
      setChecks([
        { label: "Sessional marks uploaded & verified",    ok: hasSess,   note: hasSess   ? "" : "No verified sessional marks found for this session/semester" },
        { label: "End-semester marks uploaded & verified", ok: hasEnd,    note: hasEnd    ? "" : "No verified end-semester marks found for this session/semester" },
        { label: "All submitted marks verified",           ok: noPending, warn: !noPending, note: noPending ? "" : `${pending.length} mark entries still awaiting office verification` },
      ]);
    } catch {
      setChecks([
        { label: "Sessional marks uploaded & verified",    ok: false, warn: true, note: "Could not verify — check connectivity" },
        { label: "End-semester marks uploaded & verified", ok: false, warn: true, note: "Could not verify — check connectivity" },
        { label: "All submitted marks verified",           ok: false, warn: true, note: "Could not verify — check connectivity" },
      ]);
    } finally {
      setLoading(false);
      setStep(1);
    }
  }

  async function handlePublish() {
    setLoading(true);
    try {
      const res = await api.post("/api/v1/exam/results/publish", form);
      setSnack({ open: true, msg: res.message || "Results published!", sev: "success" });
      setStep(2);
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: "error" });
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (step !== 2) return;
    async function fetchPublished() {
      setResultsLoading(true);
      try {
        const data = await api.get("/api/v1/exam/results/published", {
          session: form.session, semester: form.semester, department: form.department,
        });
        setPublishedResults(data.results ?? []);
      } catch {
        setPublishedResults([]);
      } finally {
        setResultsLoading(false);
      }
    }
    fetchPublished();
  }, [step, form.session, form.semester, form.department]);


  return (
    <Box>
      {/* {getresults()} */}
      <Typography variant="h5" fontWeight={700} mb={1}>WF-05: Publish Final Results</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Controller of Examinations — Calculate CGPA and publish final semester results
      </Typography>

      <Stepper activeStep={step} sx={{ mb: 4 }}>
        {STEPS.map(s => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
      </Stepper>

      {step === 0 && (
        <Paper sx={{ p: 3, maxWidth: 480 }}>
          <Typography variant="subtitle1" fontWeight={600} mb={2}>Select Batch to Publish</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                select fullWidth label="Session"
                value={form.session}
                onChange={e => setForm({ ...form, session: e.target.value })}
              >
                {SESSIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                select fullWidth label="Semester"
                value={form.semester}
                onChange={e => setForm({ ...form, semester: Number(e.target.value) })}
              >
                {SEMESTERS.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                select fullWidth label="Department"
                value={form.department}
                onChange={e => setForm({ ...form, department: e.target.value })}
              >
                {depts.length === 0
                  ? <MenuItem disabled>No departments found</MenuItem>
                  : depts.map(d => (
                      <MenuItem key={d.dept_code} value={d.dept_code}>
                        {d.dept_code} — {d.dept_name}
                      </MenuItem>
                    ))
                }
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained" fullWidth size="large"
                onClick={runPreCheck} disabled={loading}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : "Run Pre-Check →"}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}

      {step === 1 && checks && (
        <Paper sx={{ p: 3, maxWidth: 480 }}>
          <Typography variant="subtitle1" fontWeight={600} mb={2}>
            Pre-Publish Checklist — {form.department} | Sem {form.semester} | {form.session}
          </Typography>
          <List dense>
            {checks.map((c, i) => (
              <ListItem key={i} disablePadding sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {c.ok
                    ? <CheckCircleOutline color="success" />
                    : <WarningAmberOutlined color={c.warn ? "warning" : "error"} />}
                </ListItemIcon>
                <ListItemText
                  primary={c.label}
                  secondary={c.note || undefined}
                  primaryTypographyProps={{ fontWeight: c.ok ? 400 : 600 }}
                />
              </ListItem>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          <Alert severity={checks.some(c => !c.ok && !c.warn) ? "error" : "info"} sx={{ mb: 2 }}>
            {checks.some(c => !c.ok && !c.warn)
              ? "Critical issues found. Resolve before publishing."
              : "Ready to publish. CGPA will be calculated automatically."}
          </Alert>

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button variant="outlined" onClick={() => setStep(0)}>Back</Button>
            <Button
              variant="contained" color="success" sx={{ flex: 1 }}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <PublishOutlined />}
              onClick={handlePublish}
              disabled={loading || checks.some(c => !c.ok && !c.warn)}
            >
              Publish Results
            </Button>
          </Box>
        </Paper>
      )}

      {step === 2 && (
        <Box>
          <Paper sx={{ p: 4, maxWidth: 480, textAlign: "center", mb: 3 }}>
            <CheckCircleOutline sx={{ fontSize: 64, color: "success.main", mb: 2 }} />
            <Typography variant="h6" fontWeight={700} mb={1}>Results Published!</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Final results for {form.department} · Semester {form.semester} · {form.session} are now live.
            </Typography>
            <Button variant="outlined" onClick={() => { setStep(0); setChecks(null); setPublishedResults([]); }}>
              Publish Another Batch
            </Button>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight={600} mb={2}>Published Results</Typography>
            {resultsLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                <CircularProgress size={28} />
              </Box>
            ) : publishedResults.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No results found.</Typography>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Enrollment No</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell align="center">Total</TableCell>
                    <TableCell align="center">Grade</TableCell>
                    <TableCell align="center">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {publishedResults.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell>{r.enrollment_no}</TableCell>
                      <TableCell>{r.full_name}</TableCell>
                      <TableCell>{r.subject_code}</TableCell>
                      <TableCell align="center">{r.total_marks}</TableCell>
                      <TableCell align="center">{r.grade} ({r.grade_point})</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={r.status}
                          color={r.status === "Pass" ? "success" : "error"}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Paper>
        </Box>
      )}

      <Snackbar open={snack.open} autoHideDuration={5000} onClose={() => setSnack({ ...snack, open: false })}>
        <Alert severity={snack.sev} onClose={() => setSnack({ ...snack, open: false })}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}
