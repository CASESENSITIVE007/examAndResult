import { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, Paper, Grid, TextField, MenuItem, Button,
  CircularProgress, Table, TableHead, TableBody, TableRow,
  TableCell, Chip, Alert, Divider,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { api } from "../../api/client";

const SESSIONS = ["2025-26", "2024-25", "2023-24"];

const GRADE_COLOR = { O: "success", "A+": "success", A: "info", "B+": "info", B: "default", C: "warning", F: "error" };

export default function ViewPublishedResults() {
  const [filters, setFilters] = useState({ session: "", faculty_code: "", dept_code: "", course_code: "" });

  const [faculties, setFaculties]   = useState([]);
  const [allDepts, setAllDepts]     = useState([]);
  const [allCourses, setAllCourses] = useState([]);

  const [rows, setRows]       = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get("/api/v1/admin/academic-faculties"),
      api.get("/api/v1/admin/departments"),
      api.get("/api/v1/admin/courses"),
    ])
      .then(([af, d, c]) => { setFaculties(af); setAllDepts(d); setAllCourses(c); })
      .catch(() => {});
  }, []);

  const filteredDepts   = allDepts.filter((d) => !filters.faculty_code || d.faculty_code === filters.faculty_code);
  const filteredCourses = allCourses.filter((c) => !filters.dept_code || c.dept_code === filters.dept_code);

  function handleSession(val) {
    setFilters({ session: val, faculty_code: "", dept_code: "", course_code: "" });
    setSearched(false);
  }

  function handleFaculty(val) {
    setFilters((f) => ({ ...f, faculty_code: val, dept_code: "", course_code: "" }));
    setSearched(false);
  }

  function handleDept(val) {
    setFilters((f) => ({ ...f, dept_code: val, course_code: "" }));
    setSearched(false);
  }

  function handleCourse(val) {
    setFilters((f) => ({ ...f, course_code: val }));
    setSearched(false);
  }

  const canSearch = filters.session && filters.faculty_code && filters.dept_code && filters.course_code;

  const fetchResults = useCallback(async () => {
    if (!canSearch) return;
    setLoading(true);
    setError("");
    try {
      const params = {
        session:     filters.session,
        faculty:     filters.faculty_code,
        department:  filters.dept_code,
        course_code: filters.course_code,
      };
      const data = await api.get("/api/v1/exam/results/published", params);
      setRows(data.results ?? []);
      setSummary({ total: data.total, passed: data.passed, failed: data.failed });
      setSearched(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters, canSearch]);

  const passRate = summary?.total ? Math.round((summary.passed / summary.total) * 100) : 0;

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={1}>Published Results</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Select session → faculty → department → course to view published results
      </Typography>

      {/* Filter bar */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="flex-end">

          {/* 1. Session */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select fullWidth label="1. Session" size="small"
              value={filters.session}
              onChange={(e) => handleSession(e.target.value)}
            >
              <MenuItem value="">Select Session</MenuItem>
              {SESSIONS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>

          {/* 2. Faculty */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select fullWidth label="2. Faculty" size="small"
              value={filters.faculty_code}
              onChange={(e) => handleFaculty(e.target.value)}
              disabled={!filters.session}
            >
              <MenuItem value="">Select Faculty</MenuItem>
              {faculties.map((f) => (
                <MenuItem key={f.faculty_code} value={f.faculty_code}>
                  {f.faculty_code} — {f.faculty_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 3. Department */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select fullWidth label="3. Department" size="small"
              value={filters.dept_code}
              onChange={(e) => handleDept(e.target.value)}
              disabled={!filters.faculty_code}
            >
              <MenuItem value="">Select Department</MenuItem>
              {filteredDepts.map((d) => (
                <MenuItem key={d.dept_code} value={d.dept_code}>
                  {d.dept_code} — {d.dept_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 4. Course */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select fullWidth label="4. Course" size="small"
              value={filters.course_code}
              onChange={(e) => handleCourse(e.target.value)}
              disabled={!filters.dept_code}
            >
              <MenuItem value="">Select Course</MenuItem>
              {filteredCourses.map((c) => (
                <MenuItem key={c.course_code} value={c.course_code}>
                  {c.course_code} — {c.course_name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Search */}
          <Grid item xs={12} sm={6} md={3}>
            <Button
              variant="contained" fullWidth size="medium"
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SearchIcon />}
              onClick={fetchResults}
              disabled={loading || !canSearch}
            >
              View Results
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Summary cards */}
      {searched && summary && (
        <Grid container spacing={2} mb={3}>
          {[
            { label: "Total Results", value: summary.total,   color: "primary.main" },
            { label: "Passed",        value: summary.passed,  color: "success.main" },
            { label: "Failed",        value: summary.failed,  color: "error.main" },
            { label: "Pass Rate",     value: `${passRate}%`,  color: passRate >= 50 ? "success.main" : "error.main" },
          ].map((c) => (
            <Grid item xs={6} sm={3} key={c.label}>
              <Paper sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="h4" fontWeight={700} color={c.color}>{c.value}</Typography>
                <Typography variant="caption" color="text.secondary">{c.label}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Results table */}
      {searched && (
        <Paper sx={{ p: 0, overflow: "hidden" }}>
          <Box sx={{ px: 3, py: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Results {summary?.total > 0 ? `(${summary.total} records)` : ""}
            </Typography>
          </Box>
          <Divider />

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress />
            </Box>
          ) : rows.length === 0 ? (
            <Box sx={{ py: 5, textAlign: "center" }}>
              <Typography color="text.secondary">No published results found for the selected filters.</Typography>
            </Box>
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "grey.50" }}>
                  <TableRow>
                    <TableCell><strong>Enrollment No</strong></TableCell>
                    <TableCell><strong>Student Name</strong></TableCell>
                    <TableCell><strong>Department</strong></TableCell>
                    <TableCell align="center"><strong>Session</strong></TableCell>
                    <TableCell align="center"><strong>Sem</strong></TableCell>
                    <TableCell><strong>Subject Code</strong></TableCell>
                    <TableCell align="center"><strong>Sessional</strong></TableCell>
                    <TableCell align="center"><strong>End-Sem</strong></TableCell>
                    <TableCell align="center"><strong>Total</strong></TableCell>
                    <TableCell align="center"><strong>Grade</strong></TableCell>
                    <TableCell align="center"><strong>Status</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((r, i) => (
                    <TableRow key={i} hover>
                      <TableCell sx={{ fontFamily: "monospace" }}>{r.enrollment_no}</TableCell>
                      <TableCell>{r.full_name}</TableCell>
                      <TableCell>{r.department}</TableCell>
                      <TableCell align="center">{r.session}</TableCell>
                      <TableCell align="center">{r.semester}</TableCell>
                      <TableCell sx={{ fontFamily: "monospace" }}>{r.subject_code}</TableCell>
                      <TableCell align="center">{r.sessional_marks}</TableCell>
                      <TableCell align="center">{r.end_sem_marks}</TableCell>
                      <TableCell align="center"><strong>{r.total_marks}</strong></TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${r.grade} (${r.grade_point})`}
                          color={GRADE_COLOR[r.grade] ?? "default"}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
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
            </Box>
          )}
        </Paper>
      )}
    </Box>
  );
}
