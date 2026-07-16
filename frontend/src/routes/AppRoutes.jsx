import { Routes, Route } from 'react-router-dom';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import Profile from '../pages/Profile';
import AccountSettings from '../pages/AccountSettings';
import TacPhamList from '../pages/TacPhamList';
import TacPhamDetail from '../pages/TacPhamDetail';
import Dashboard from '../pages/Dashboard';
import AdminPage from '../pages/AdminPage';
import ProtectedRoute from '../components/ProtectedRoute';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/tacpham" element={<TacPhamList />} />
      <Route path="/tacpham/:id" element={<TacPhamDetail />} />

      <Route path="/profile" element={<Profile />} />
      <Route
        path="/account/settings"
        element={
          <ProtectedRoute>
            <AccountSettings />
          </ProtectedRoute>
        }
      />
      <Route path="/dashboard" element={<Dashboard />} />

      {/* Chỉ admin mới truy cập được */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/unauthorized"
        element={
          <div className="container py-5 text-center">
            <h2 className="text-danger">403 - Không có quyền truy cập</h2>
            <p className="text-muted">Bạn không có quyền xem trang này.</p>
          </div>
        }
      />

      <Route path="*" element={
        <div className="container py-5 text-center">
          <h2 className="text-danger">404 - Trang không tồn tại</h2>
          <p className="text-muted">Trang bạn đang tìm không tồn tại.</p>
        </div>
      } />
    </Routes>
  );
};

export default AppRoutes;
