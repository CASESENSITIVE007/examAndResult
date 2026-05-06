import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Box, Drawer, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton,
  Button, Divider, Avatar, Chip, useMediaQuery, useTheme,
} from '@mui/material';
import MenuIcon            from '@mui/icons-material/Menu';
import LogoutIcon          from '@mui/icons-material/Logout';
import SchoolIcon          from '@mui/icons-material/School';
import UploadFileIcon      from '@mui/icons-material/UploadFile';
import CalendarMonthIcon   from '@mui/icons-material/CalendarMonth';
import BarChartIcon        from '@mui/icons-material/BarChart';
import AssignmentIcon      from '@mui/icons-material/Assignment';
import VerifiedUserIcon    from '@mui/icons-material/VerifiedUser';
import PublishIcon         from '@mui/icons-material/Publish';
import PersonIcon          from '@mui/icons-material/Person';
import PersonAddIcon       from '@mui/icons-material/PersonAdd';
import MenuBookIcon        from '@mui/icons-material/MenuBook';
import SettingsIcon        from '@mui/icons-material/Settings';
import ManageAccountsIcon  from '@mui/icons-material/ManageAccounts';

import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 260;

const ICON_MAP = {
  Assignment:   <AssignmentIcon />,
  Upload:       <UploadFileIcon />,
  Calendar:     <CalendarMonthIcon />,
  BarChart:     <BarChartIcon />,
  Verified:     <VerifiedUserIcon />,
  Publish:      <PublishIcon />,
  Person:       <PersonIcon />,
  PersonAdd:    <PersonAddIcon />,
  MenuBook:     <MenuBookIcon />,
  Settings:     <SettingsIcon />,
  ManageAccounts: <ManageAccountsIcon />,
};

const MENU_CONFIG = {
  student:      [{ label: 'My Results',       path: '/student/results',      icon: 'Assignment' }],
  faculty:      [{ label: 'Upload Marks',     path: '/faculty/upload-marks', icon: 'Upload' },
                 { label: 'View Datesheet',   path: '/admin/datesheet',      icon: 'Calendar' }],
  dept_admin:   [{ label: 'Add Student',      path: '/staff/add-student',    icon: 'PersonAdd' },
                 { label: 'Create Datesheet', path: '/admin/datesheet',      icon: 'Calendar' },
                 { label: 'Manage Subjects',  path: '/admin/subjects',       icon: 'MenuBook' },
                 { label: 'View Analytics',   path: '/hod/analytics',        icon: 'BarChart' }],
  office_staff: [{ label: 'Verify Marks',     path: '/staff/verify-marks',   icon: 'Verified' },
                 { label: 'Add Student',      path: '/staff/add-student',    icon: 'PersonAdd' }],
  coe:          [{ label: 'System Setup',       path: '/coe/setup',            icon: 'Settings' },
                 { label: 'Manage Staff',      path: '/coe/manage-staff',     icon: 'ManageAccounts' },
                 { label: 'Create Datesheet',  path: '/admin/datesheet',      icon: 'Calendar' },
                 { label: 'Manage Subjects',   path: '/admin/subjects',       icon: 'MenuBook' },
                 { label: 'Add Student',       path: '/staff/add-student',    icon: 'PersonAdd' },
                 { label: 'Publish Results',   path: '/coe/publish-results',  icon: 'Publish' },
                 { label: 'Published Results', path: '/results/published',    icon: 'Assignment' },
                 { label: 'Analytics',         path: '/hod/analytics',        icon: 'BarChart' }],
  hod:          [{ label: 'Analytics',         path: '/hod/analytics',        icon: 'BarChart' },
                 { label: 'Published Results', path: '/results/published',    icon: 'Assignment' }],
  dean:         [{ label: 'Analytics',         path: '/dean/analytics',       icon: 'BarChart' },
                 { label: 'Published Results', path: '/results/published',    icon: 'Assignment' }],
  registrar:    [{ label: 'Analytics',         path: '/dean/analytics',       icon: 'BarChart' },
                 { label: 'Published Results', path: '/results/published',    icon: 'Assignment' }],
  vc:           [{ label: 'Analytics',         path: '/dean/analytics',       icon: 'BarChart' },
                 { label: 'Published Results', path: '/results/published',    icon: 'Assignment' }],
};

const ROLE_LABELS = {
  student: 'Student', faculty: 'Faculty', dept_admin: 'Dept Admin',
  office_staff: 'Office Staff', coe: 'CoE', hod: 'HoD',
  dean: 'Dean', registrar: 'Registrar', vc: 'Vice Chancellor',
};

export default function MainLayout() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const theme      = useTheme();
  const isMobile   = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout } = useAuth();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const menuItems = MENU_CONFIG[user?.role] || [];

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 2 }}>
        <SchoolIcon color="primary" fontSize="large" />
        <Box>
          <Typography variant="h6" fontWeight={700} lineHeight={1.2}>UAMP</Typography>
          <Typography variant="caption" color="text.secondary">Exam &amp; Results</Typography>
        </Box>
      </Box>

      <Divider />

      <List sx={{ flex: 1, pt: 1 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ px: 1, mb: 0.5 }}>
              <ListItemButton
                selected={isActive}
                onClick={() => { navigate(item.path); if (isMobile) setDrawerOpen(false); }}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: '#fff',
                    '& .MuiListItemIcon-root': { color: '#fff' },
                    '&:hover': { backgroundColor: 'primary.dark' },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {ICON_MAP[item.icon] || <AssignmentIcon />}
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider />

      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}>
            {user?.full_name?.charAt(0) || '?'}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} noWrap>{user?.full_name}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {ROLE_LABELS[user?.role] || user?.role}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: '1px solid #e0e0e0' },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <AppBar position="sticky" elevation={0}
          sx={{ bgcolor: '#fff', color: 'text.primary', borderBottom: '1px solid #e0e0e0' }}>
          <Toolbar sx={{ gap: 2 }}>
            {isMobile && (
              <IconButton edge="start" onClick={() => setDrawerOpen(true)}>
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
              Exam &amp; Result Management
            </Typography>
            <Chip
              label={ROLE_LABELS[user?.role] || user?.role}
              color="primary"
              size="small"
              variant="outlined"
            />
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
