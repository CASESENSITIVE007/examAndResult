import { useState, useEffect } from "react";
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, Button, Checkbox, Alert, Snackbar, CircularProgress,
  TableContainer, Divider, Tabs, Tab, TextField, MenuItem, Grid,
} from "@mui/material";
import { VerifiedOutlined, HourglassEmpty, HistoryOutlined } from "@mui/icons-material";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const SESSIONS   = ["2025-26", "2024-25", "2023-24"];
const EXAM_TYPES = [
  { value: "end_semester", label: "End Semester" },
  { value: "sessional",    label: "Sessional" },
];

// ── Pending tab ──────────────────────────────────────────────────────────────
function PendingTab({ dept }) {
  const [pending,    setPending]    = useState([]);
  const [selected,   setSelected]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [snack,      setSnack]      = useState({ open: false, msg: "", sev: "success" });

  useEffect(() => { fetchPending(); }, []);

  async function fetchPending() {
    setLoading(true);
    try { setPending(await api.get("/api/v1/exam/marks/pending")); }
    catch { setPending([]); }
    finally { setLoading(false); }
  }

  function toggleSelect(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function toggleAll() {
    setSelected(selected.length === pending.length ? [] : pending.map(m => m.mark_id));
  }

  async function handleVerify() {
    if (!selected.length) return;
    setSubmitting(true);
    try {
      await api.put("/api/v1/exam/marks/verify", { mark_ids: selected });
      setSnack({ open: true, msg: `${selected.length} marks verified successfully`, sev: "success" });
      setSelected([]);
      fetchPending();
    } catch (e) {
      setSnack({ open: true, msg: e.message, sev: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  const grouped = pending.reduce((acc, m) => {
    const key = `${m.subject_code}||${m.subject_name}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  if (loading) return (
    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box>
  );

  if (pending.length === 0) return (
    <Paper sx={{ p: 4, textAlign: "center", mt: 2 }}>
      <VerifiedOutlined sx={{ fontSize: 48, color: "success.main", mb: 1 }} />
      <Typography variant="h6" color="text.secondary">No pending marks</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        All submitted marks for your department have been verified.
      </Typography>
    </Paper>
  );

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2, mb: 2 }}>
        <Paper sx={{ px: 2, py: 1, bgcolor: "warning.light", display: "flex", alignItems: "center", gap: 1 }}>
          <HourglassEmpty color="warning" fontSize="small" />
          <Typography variant="body2" fontWeight={600}>
            {pending.length} entries pending verification
          </Typography>
          <Checkbox
            checked={selected.length === pending.length && pending.length > 0}
            indeterminate={selected.length > 0 && selected.length < pending.length}
            onChange={toggleAll} size="small" sx={{ ml: 2 }}
          />
          <Typography variant="caption">Select All</Typography>
        </Paper>
        <Button
          variant="contained"
          startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <VerifiedOutlined />}
          onClick={handleVerify}
          disabled={!selected.length || submitting}
        >
          Verify Selected ({selected.length})
        </Button>
      </Box>

      {Object.entries(grouped).map(([key, marks]) => {
        const [code, name] = key.split("||");
        return (
          <Paper key={key} sx={{ mb: 2, overflow: "hidden" }}>
            <Box sx={{ px: 2, py: 1.5, bgcolor: "primary.main", color: "white" }}>
              <Typography variant="subtitle1" fontWeight={600}>{code} — {name}</Typography>
              <Typography variant="caption">
                Uploaded by: {marks[0].uploaded_by_name} · Exam date: {marks[0].exam_date} · Dept: {marks[0].department}
              </Typography>
            </Box>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={marks.every(m => selected.includes(m.mark_id))}
                        indeterminate={marks.some(m => selected.includes(m.mark_id)) && !marks.every(m => selected.includes(m.mark_id))}
                        onChange={() => {
                          const ids = marks.map(m => m.mark_id);
                          const allIn = ids.every(id => selected.includes(id));
                          setSelected(prev => allIn ? prev.filter(id => !ids.includes(id)) : [...new Set([...prev, ...ids])]);
                        }}
                      />
                    </TableCell>
                    <TableCell>Enrollment No.</TableCell>
                    <TableCell>Student Name</TableCell>
                    <TableCell align="center">Exam Type</TableCell>
                    <TableCell align="center">Marks</TableCell>
                    <TableCell align="center">Session</TableCell>
                    <TableCell align="center">Sem</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {marks.map(m => (
                    <TableRow key={m.mark_id} hover selected={selected.includes(m.mark_id)}>
                      <TableCell padding="checkbox">
                        <Checkbox checked={selected.includes(m.mark_id)} onChange={() => toggleSelect(m.mark_id)} />
                      </TableCell>
                      <TableCell><Chip label={m.enrollment_no} size="small" variant="outlined" /></TableCell>
                      <TableCell>{m.student_name}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={m.exam_type === "sessional" ? "Sessional /40" : "End-Sem /60"}
                          size="small"
                          color={m.exam_type === "sessional" ? "secondary" : "primary"}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center"><Typography fontWeight={600}>{m.raw_marks}</Typography></TableCell>
                      <TableCell align="center">{m.session}</TableCell>
                      <TableCell align="center">Sem {m.semester}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        );
      })}

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.sev} onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

// ── History tab ──────────────────────────────────────────────────────────────
function HistoryTab() {
  const [session,   setSession]   = useState("");
  const [examType,  setExamType]  = useState("");
  const [history,   setHistory]   = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [searched,  setSearched]  = useState(false);

  async function fetchHistory() {
    setLoading(true);
    try {
      const params = {};
      if (session)  params.session   = session;
      if (examType) params.exam_type = examType;
      setHistory(await api.get("/api/v1/exam/marks/history", params));
      setSearched(true);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }

  // group by subject
  const grouped = history.reduce((acc, m) => {
    const key = `${m.subject_code}||${m.subject_name}||${m.session}||${m.semester}||${m.exam_type}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  return (
    <Box sx={{ mt: 2 }}>
      {/* Filter bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth size="small" label="Session"
              value={session} onChange={e => setSession(e.target.value)}
            >
              <MenuItem value="">All Sessions</MenuItem>
              {SESSIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth size="small" label="Exam Type"
              value={examType} onChange={e => setExamType(e.target.value)}
            >
              <MenuItem value="">All Types</MenuItem>
              {EXAM_TYPES.map(et => <MenuItem key={et.value} value={et.value}>{et.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button variant="contained" fullWidth onClick={fetchHistory} disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <HistoryOutlined />}>
              Load History
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box>
      ) : !searched ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <HistoryOutlined sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
          <Typography color="text.secondary">Select filters and click Load History to view verified marks.</Typography>
        </Paper>
      ) : history.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary">No verified marks found for the selected filters.</Typography>
        </Paper>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {history.length} verified entries across {Object.keys(grouped).length} subject-batches
          </Typography>

          {Object.entries(grouped).map(([key, marks]) => {
            const [code, name, sess, sem, et] = key.split("||");
            return (
              <Paper key={key} sx={{ mb: 2, overflow: "hidden" }}>
                <Box sx={{ px: 2, py: 1.5, bgcolor: "success.main", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={600}>{code} — {name}</Typography>
                    <Typography variant="caption">
                      Session: {sess} · Sem {sem} · {et === "end_semester" ? "End Semester" : "Sessional"}
                    </Typography>
                  </Box>
                  <Chip label={`${marks.length} students`} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff" }} />
                </Box>
                <TableContainer>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: "grey.50" }}>
                      <TableRow>
                        <TableCell><strong>#</strong></TableCell>
                        <TableCell><strong>Enrollment No.</strong></TableCell>
                        <TableCell><strong>Student Name</strong></TableCell>
                        <TableCell align="center"><strong>Marks</strong></TableCell>
                        <TableCell><strong>Uploaded By</strong></TableCell>
                        <TableCell><strong>Verified By</strong></TableCell>
                        <TableCell align="center"><strong>Status</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {marks.map((m, i) => (
                        <TableRow key={m.mark_id} hover>
                          <TableCell>{i + 1}</TableCell>
                          <TableCell><Chip label={m.enrollment_no} size="small" variant="outlined" /></TableCell>
                          <TableCell>{m.student_name}</TableCell>
                          <TableCell align="center"><Typography fontWeight={700}>{m.raw_marks}</Typography></TableCell>
                          <TableCell>{m.uploaded_by_name}</TableCell>
                          <TableCell>{m.verified_by_name ?? "—"}</TableCell>
                          <TableCell align="center">
                            <Chip label="Verified" color="success" size="small" icon={<VerifiedOutlined />} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            );
          })}
        </>
      )}
    </Box>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function VerifyMarks() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Marks Verification</Typography>
          <Typography variant="body2" color="text.secondary">
            Review faculty-submitted marks and view verified history
          </Typography>
        </Box>
        {user?.department && (
          <Chip
            label={`Dept: ${user.department}`}
            color="primary" variant="outlined"
          />
        )}
      </Box>

      <Divider sx={{ mb: 0 }} />

      {/* Tabs */}
      <Paper sx={{ mb: 0 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab icon={<HourglassEmpty />} iconPosition="start" label="Pending Verification" />
          <Tab icon={<HistoryOutlined />} iconPosition="start" label="Verified History" />
        </Tabs>
      </Paper>

      {tab === 0 && <PendingTab dept={user?.department} />}
      {tab === 1 && <HistoryTab />}
    </Box>
  );
}
