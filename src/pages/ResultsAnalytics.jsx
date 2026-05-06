import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Grid, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Chip, TextField, MenuItem, CircularProgress,
} from '@mui/material';
import PeopleAltIcon   from '@mui/icons-material/PeopleAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SchoolIcon      from '@mui/icons-material/School';
import DownloadIcon    from '@mui/icons-material/Download';
import { api }         from '../api/client';
import { useAuth }     from '../context/AuthContext';

const SESSIONS  = ['2025-26', '2024-25', '2023-24'];
const SEMESTERS = ['', 1, 2, 3, 4, 5, 6, 7, 8];

const MOCK = {
  summary: { total: 10, passed: 9, pass_percentage: 90.0, avg_cgpa: 8.4 },
  students: [
    { enrollment_no: '22-MCA-02', full_name: 'Sara Khan',    department: 'MCA', cgpa: 9.8, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-01', full_name: 'Amit Kumar',   department: 'MCA', cgpa: 9.2, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-05', full_name: 'Mohd Saad',    department: 'MCA', cgpa: 8.75, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-04', full_name: 'Priya Patel',  department: 'MCA', cgpa: 8.5, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-06', full_name: 'Ankita Joshi', department: 'MCA', cgpa: 8.2, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-03', full_name: 'Rahul Singh',  department: 'MCA', cgpa: 7.8, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-07', full_name: 'Ravi Verma',   department: 'MCA', cgpa: 7.5, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-08', full_name: 'Divya Sharma', department: 'MCA', cgpa: 7.1, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-09', full_name: 'Nikhil Gupta', department: 'MCA', cgpa: 6.8, overall_status: 'Pass' },
    { enrollment_no: '22-MCA-10', full_name: 'Pooja Yadav',  department: 'MCA', cgpa: 3.5, overall_status: 'Fail' },
  ],
};

export default function ResultsAnalytics() {
  const { user }       = useAuth();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession]   = useState('2025-26');
  const [semester, setSemester] = useState('');

  useEffect(() => { fetchData(); }, [session, semester]);

  async function fetchData() {
    setLoading(true);
    const params = new URLSearchParams({ session });
    if (semester) params.append('semester', semester);
    try {
      const res = await api.get(`/api/v1/exam/results/department?${params}`);
      setData(res);
    } catch {
      setData(MOCK);
    } finally {
      setLoading(false);
    }
  }

  const title = ['hod','dept_admin'].includes(user?.role)
    ? 'WF-03: Results Analytics Dashboard'
    : `${user?.role?.toUpperCase()} — Results Overview`;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>{title}</Typography>
          <Typography variant="body2" color="text.secondary">
            Student performance overview — {session}{semester ? ` · Sem ${semester}` : ''}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField select size="small" label="Session" value={session} onChange={e => setSession(e.target.value)} sx={{ minWidth: 120 }}>
            {SESSIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField select size="small" label="Semester" value={semester} onChange={e => setSemester(e.target.value)} sx={{ minWidth: 120 }}>
            <MenuItem value="">All</MenuItem>
            {[1,2,3,4,5,6,7,8].map(s => <MenuItem key={s} value={s}>Sem {s}</MenuItem>)}
          </TextField>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
      ) : (
        <>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {[
              { label: 'Total Students', value: data.summary.total,            icon: <PeopleAltIcon sx={{ fontSize:40 }}/>, color:'#1976d2' },
              { label: 'Pass %',         value: `${data.summary.pass_percentage}%`, icon: <CheckCircleIcon sx={{ fontSize:40 }}/>, color:'#2e7d32' },
              { label: 'Average CGPA',   value: data.summary.avg_cgpa,         icon: <SchoolIcon sx={{ fontSize:40 }}/>, color:'#ed6c02' },
            ].map(card => (
              <Grid size={{ xs:12, sm:4 }} key={card.label}>
                <Card elevation={2} sx={{ borderLeft: `5px solid ${card.color}` }}>
                  <CardContent sx={{ display:'flex', alignItems:'center', gap:2 }}>
                    <Box sx={{ color: card.color }}>{card.icon}</Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">{card.label}</Typography>
                      <Typography variant="h4" fontWeight={700}>{card.value}</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:1 }}>
            <Typography variant="h6" fontWeight={600}>Student Rankings</Typography>
            <Button variant="outlined" startIcon={<DownloadIcon />}
              onClick={() => alert('PDF download — integrate jsPDF or backend endpoint')}>
              Download PDF Report
            </Button>
          </Box>

          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor:'primary.main' }}>
                  {['Rank','Enrollment No.','Student Name','Department','CGPA','Status'].map(h => (
                    <TableCell key={h} sx={{ color:'#fff', fontWeight:700 }}
                      align={['CGPA','Status'].includes(h) ? 'center' : 'left'}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.students.map((s, i) => (
                  <TableRow key={s.enrollment_no} hover>
                    <TableCell>
                      <Chip label={`#${i+1}`} size="small"
                        color={i < 3 ? 'primary' : 'default'}
                        variant={i < 3 ? 'filled' : 'outlined'} />
                    </TableCell>
                    <TableCell>{s.enrollment_no}</TableCell>
                    <TableCell sx={{ fontWeight: i < 3 ? 700 : 400 }}>{s.full_name}</TableCell>
                    <TableCell>{s.department}</TableCell>
                    <TableCell align="center">
                      <Typography fontWeight={600}>{Number(s.cgpa || 0).toFixed(2)}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={s.overall_status || '—'}
                        color={s.overall_status === 'Pass' ? 'success' : 'error'} size="small" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  );
}
