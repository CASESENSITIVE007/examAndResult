import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Card, CardContent, Grid, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Divider, CircularProgress,
} from '@mui/material';
import PersonIcon      from '@mui/icons-material/Person';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useAuth }     from '../context/AuthContext';
import { api }         from '../api/client';

const GRADE_COLOR = { O: 'success', 'A+': 'success', A: 'primary', 'B+': 'primary', B: 'info', C: 'warning', F: 'error' };

export default function StudentResults() {
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/v1/exam/results/me')
      .then(res => setData(res))
      .catch(() => setData({ student: null, results: [], cgpa: 0 }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
      <CircularProgress />
    </Box>
  );

  if (!data?.student) return (
    <Box sx={{ p: 4, textAlign: 'center' }}>
      <Typography color="text.secondary">Student record not found. Contact the Examination Cell.</Typography>
    </Box>
  );

  const { student, results } = data;
  const totalSessional = results.reduce((s, r) => s + (r.sessional_marks || 0), 0);
  const totalEndSem    = results.reduce((s, r) => s + (r.end_sem_marks || 0), 0);
  const totalMarks     = results.reduce((s, r) => s + (r.total_marks || 0), 0);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        WF-04: Student Academic Report
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid size={{ xs: 12, md: 7 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: 28 }}>
                <PersonIcon fontSize="large" />
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={700}>{student.full_name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Enrollment: <strong>{student.enrollment_no}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Semester: <strong>{student.current_semester}</strong>
                  &nbsp;|&nbsp; Dept: <strong>{student.department}</strong>
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card elevation={3} sx={{ background: 'linear-gradient(135deg,#1976d2,#42a5f5)', color:'#fff', maxWidth: 300, ml: { md: 'auto' } }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
                <EmojiEventsIcon sx={{ fontSize: 48 }} />
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.85 }}>Current CGPA</Typography>
                  <Typography variant="h3" fontWeight={800}>{Number(data.cgpa || 0).toFixed(2)}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>Subject-wise Results</Typography>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'primary.main' }}>
              {['#','Subject Code','Internal (40)','External (60)','Total (100)','Grade','Status'].map(h => (
                <TableCell key={h} sx={{ color:'#fff', fontWeight:700 }} align={h==='#'?'left':'center'}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {results.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  Results have not been published yet.
                </TableCell>
              </TableRow>
            )}
            {results.map((r, i) => (
              <TableRow key={r.subject_code || i} hover>
                <TableCell>{i + 1}</TableCell>
                <TableCell align="center">
                  <Chip label={r.subject_code} size="small" variant="outlined" />
                </TableCell>
                <TableCell align="center">{r.sessional_marks ?? '—'}</TableCell>
                <TableCell align="center">{r.end_sem_marks ?? '—'}</TableCell>
                <TableCell align="center"><Typography fontWeight={600}>{r.total_marks}</Typography></TableCell>
                <TableCell align="center">
                  <Chip label={r.grade || '—'} size="small" color={GRADE_COLOR[r.grade] || 'default'} />
                </TableCell>
                <TableCell align="center">
                  <Chip label={r.status} size="small" color={r.status === 'Pass' ? 'success' : 'error'} />
                </TableCell>
              </TableRow>
            ))}
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell colSpan={2} align="right"><Typography fontWeight={700}>Total</Typography></TableCell>
              <TableCell align="center"><Typography fontWeight={700}>{totalSessional}</Typography></TableCell>
              <TableCell align="center"><Typography fontWeight={700}>{totalEndSem}</Typography></TableCell>
              <TableCell align="center"><Typography fontWeight={700}>{totalMarks}</Typography></TableCell>
              <TableCell colSpan={2} />
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      <Divider sx={{ my: 3 }} />
      <Typography variant="body2" color="text.secondary" textAlign="center">
        Computer-generated academic report. For official records, contact the Examination Cell.
      </Typography>
    </Box>
  );
}
