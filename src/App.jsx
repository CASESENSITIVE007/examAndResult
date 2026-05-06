import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

import { AuthProvider, useAuth } from './context/AuthContext';
import Login              from './pages/Login';
import MainLayout         from './layouts/MainLayout';
import StudentResults     from './pages/StudentResults';
import FacultyMarksUpload from './pages/FacultyMarksUpload';
import CreateDatesheet    from './pages/CreateDatesheet';
import ResultsAnalytics   from './pages/ResultsAnalytics';
import VerifyMarks        from './pages/OfficeStaff/VerifyMarks';
import AddStudent         from './pages/OfficeStaff/AddStudent';
import PublishResults       from './pages/CoE/PublishResults';
import ViewPublishedResults from './pages/CoE/ViewPublishedResults';
import ManageSetup          from './pages/CoE/ManageSetup';
import ManageStaff          from './pages/CoE/ManageStaff';
import ManageSubjects     from './pages/Admin/ManageSubjects';

const theme = createTheme({
  palette: {
    primary:    { main: '#1565c0' },
    secondary:  { main: '#7b1fa2' },
    background: { default: '#f5f6fa' },
  },
  typography: { fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif' },
  shape: { borderRadius: 8 },
});

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function DefaultRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const map = {
    student:      '/student/results',
    faculty:      '/faculty/upload-marks',
    dept_admin:   '/admin/datesheet',
    office_staff: '/staff/verify-marks',
    coe:          '/coe/publish-results',
    hod:          '/hod/analytics',
    dean:         '/dean/analytics',
    registrar:    '/dean/analytics',
    vc:           '/dean/analytics',
  };
  return <Navigate to={map[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<MainLayout />}>
              <Route index element={<DefaultRedirect />} />

              <Route path="/student/results" element={
                <ProtectedRoute roles={['student']}>
                  <StudentResults />
                </ProtectedRoute>
              } />

              <Route path="/faculty/upload-marks" element={
                <ProtectedRoute roles={['faculty']}>
                  <FacultyMarksUpload />
                </ProtectedRoute>
              } />

              <Route path="/admin/datesheet" element={
                <ProtectedRoute roles={['dept_admin', 'coe', 'faculty']}>
                  <CreateDatesheet />
                </ProtectedRoute>
              } />

              <Route path="/staff/verify-marks" element={
                <ProtectedRoute roles={['office_staff']}>
                  <VerifyMarks />
                </ProtectedRoute>
              } />

              <Route path="/staff/add-student" element={
                <ProtectedRoute roles={['office_staff', 'coe', 'dept_admin']}>
                  <AddStudent />
                </ProtectedRoute>
              } />

              <Route path="/admin/subjects" element={
                <ProtectedRoute roles={['dept_admin', 'coe']}>
                  <ManageSubjects />
                </ProtectedRoute>
              } />

              <Route path="/coe/setup" element={
                <ProtectedRoute roles={['coe']}>
                  <ManageSetup />
                </ProtectedRoute>
              } />

              <Route path="/coe/manage-staff" element={
                <ProtectedRoute roles={['coe']}>
                  <ManageStaff />
                </ProtectedRoute>
              } />

              <Route path="/coe/publish-results" element={
                <ProtectedRoute roles={['coe']}>
                  <PublishResults />
                </ProtectedRoute>
              } />

              <Route path="/results/published" element={
                <ProtectedRoute roles={['coe', 'hod', 'dean', 'registrar', 'vc', 'dept_admin']}>
                  <ViewPublishedResults />
                </ProtectedRoute>
              } />

              <Route path="/hod/analytics" element={
                <ProtectedRoute roles={['hod', 'dept_admin', 'coe']}>
                  <ResultsAnalytics />
                </ProtectedRoute>
              } />

              <Route path="/dean/analytics" element={
                <ProtectedRoute roles={['dean', 'registrar', 'vc']}>
                  <ResultsAnalytics />
                </ProtectedRoute>
              } />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
