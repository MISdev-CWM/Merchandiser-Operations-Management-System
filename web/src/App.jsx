import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import UserManagementPage from './pages/users/UserManagementPage.jsx';
import BrandManagementPage from './pages/brands/BrandManagementPage.jsx';
import AccessManagementPage from './pages/access/AccessManagementPage.jsx';
import ProfilePage from './pages/profile/ProfilePage.jsx';
// import SessionsPage from './pages/sessions/SessionsPage.jsx';
import SuperAdminHome from './features/roles/super-admin/index.jsx';
import AdminHome from './features/roles/admin/index.jsx';
import BrandManagerHome from './features/roles/brand-manager/index.jsx';
import ReportViewerHome from './features/roles/report-viewer/index.jsx';
import MerchandiserHome from './features/roles/merchandiser/index.jsx';
import { ROLE_HOME } from './lib/roles.js';

function AuthGate({ children }) {
  const { session } = useAuth();
  return session ? children : <Navigate to="/login" replace />;
}

function RoleGate({ children, allowed }) {
  const { role } = useAuth();
  return allowed.includes(role) ? children : <Navigate to={ROLE_HOME[role] || '/login'} replace />;
}

function HomeRedirect() {
  const { role } = useAuth();
  return <Navigate to={ROLE_HOME[role] || '/login'} replace />;
}

export default function App() {
  const { session } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={session ? <HomeRedirect /> : <LoginPage />} />
      <Route element={<AuthGate><AppShell /></AuthGate>}>
        <Route index element={<HomeRedirect />} />
        <Route path="home/super-admin" element={<RoleGate allowed={['super_admin']}><SuperAdminHome /></RoleGate>} />
        <Route path="home/admin" element={<RoleGate allowed={['admin']}><AdminHome /></RoleGate>} />
        <Route path="home/brand-manager" element={<RoleGate allowed={['brand_manager']}><BrandManagerHome /></RoleGate>} />
        <Route path="home/report-viewer" element={<RoleGate allowed={['report_viewer']}><ReportViewerHome /></RoleGate>} />
        <Route path="home/merchandiser" element={<RoleGate allowed={['merchandiser']}><MerchandiserHome /></RoleGate>} />
        <Route path="users" element={<RoleGate allowed={['super_admin']}><UserManagementPage /></RoleGate>} />
        <Route path="brands" element={<RoleGate allowed={['super_admin']}><BrandManagementPage /></RoleGate>} />
        <Route path="access" element={<RoleGate allowed={['super_admin']}><AccessManagementPage /></RoleGate>} />
        <Route path="profile" element={<ProfilePage />} />
        {/* <Route path="sessions" element={<SessionsPage />} /> */}
      </Route>
      <Route path="*" element={<Navigate to={session ? '/' : '/login'} replace />} />
    </Routes>
  );
}