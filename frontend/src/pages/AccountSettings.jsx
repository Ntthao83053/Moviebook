import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUserCircle, FaCamera, FaLock, FaTrash, FaSave } from 'react-icons/fa';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { getAvatarUrl } from '../utils/format';

const AccountSettings = () => {
  const { user, updateUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // ---------- Thông tin cơ bản ----------
  const [fullname, setFullname] = useState(user?.fullname || '');
  const [savingInfo, setSavingInfo] = useState(false);

  // ---------- Avatar ----------
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // ---------- Đổi mật khẩu ----------
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  // ---------- Xóa tài khoản ----------
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [showDeleteBox, setShowDeleteBox] = useState(false);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h3>Vui lòng đăng nhập để truy cập cài đặt tài khoản</h3>
      </div>
    );
  }

  // ================= Thông tin cơ bản =================
  const handleSaveInfo = async (e) => {
    e.preventDefault();
    if (fullname.trim().length < 2) {
      toast.error('Tên phải có ít nhất 2 ký tự');
      return;
    }
    setSavingInfo(true);
    try {
      const res = await api.put('/profile', { fullname: fullname.trim() });
      updateUser({ fullname: res.data.user.fullname });
      toast.success('Cập nhật thông tin thành công');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể cập nhật thông tin');
    } finally {
      setSavingInfo(false);
    }
  };

  // ================= Avatar =================
  const handlePickAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', avatarFile);

      // Bỏ header 'Content-Type: application/json' mặc định để trình duyệt
      // tự sinh boundary cho multipart/form-data
      const res = await api.post('/profile/avatar', formData, {
        headers: { 'Content-Type': undefined },
      });

      updateUser({ avatar: res.data.avatar });
      setAvatarFile(null);
      setAvatarPreview(null);
      toast.success('Cập nhật ảnh đại diện thành công');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể tải lên ảnh đại diện');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // ================= Đổi mật khẩu =================
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (pwdForm.newPassword.length < 8) {
      toast.error('Mật khẩu mới phải có ít nhất 8 ký tự');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/profile/password', pwdForm);
      toast.success('Đổi mật khẩu thành công');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg = err.response?.data?.message;
      toast.error(typeof msg === 'string' ? msg : 'Không thể đổi mật khẩu');
    } finally {
      setSavingPassword(false);
    }
  };

  // ================= Xóa tài khoản =================
  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error('Vui lòng nhập mật khẩu để xác nhận');
      return;
    }

    setDeleting(true);
    try {
      await api.delete('/profile', { data: { password: deletePassword } });
      toast.success('Tài khoản đã được xóa. Hẹn gặp lại!');
      logout();
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message;
      toast.error(typeof msg === 'string' ? msg : 'Không thể xóa tài khoản, kiểm tra lại mật khẩu');
    } finally {
      setDeleting(false);
    }
  };

  const avatarUrl = avatarPreview || getAvatarUrl(user.avatar);

  return (
    <div className="container py-5">
      <h2 className="mb-4">Cài đặt tài khoản</h2>

      <div className="row g-4">
        {/* ============ Thông tin cơ bản + Avatar ============ */}
        <div className="col-md-6">
          <div className="card bg-dark border-secondary h-100">
            <div className="card-body p-4">
              <h5 className="mb-4">Hồ sơ cá nhân</h5>

              <div className="text-center mb-4">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="avatar"
                    className="rounded-circle mb-3"
                    style={{ width: 120, height: 120, objectFit: 'cover' }}
                  />
                ) : (
                  <FaUserCircle size={120} className="text-secondary mb-3" />
                )}

                <div>
                  <label className="btn btn-outline-danger btn-sm">
                    <FaCamera className="me-2" />
                    Chọn ảnh mới
                    <input type="file" accept="image/*" hidden onChange={handlePickAvatar} />
                  </label>

                  {avatarFile && (
                    <button
                      className="btn btn-danger btn-sm ms-2"
                      onClick={handleUploadAvatar}
                      disabled={uploadingAvatar}
                    >
                      {uploadingAvatar ? 'Đang tải...' : 'Lưu ảnh'}
                    </button>
                  )}
                </div>
                <div className="form-text">JPG, PNG, WEBP hoặc GIF, tối đa 2MB</div>
              </div>

              <form onSubmit={handleSaveInfo}>
                <div className="mb-3">
                  <label className="form-label fw-bold">Họ và tên</label>
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-secondary"
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Email</label>
                  <input
                    type="email"
                    className="form-control bg-dark text-white border-secondary"
                    value={user.email}
                    disabled
                    readOnly
                  />
                  <div className="form-text">Email không thể thay đổi</div>
                </div>

                <button type="submit" className="btn btn-danger" disabled={savingInfo}>
                  <FaSave className="me-2" />
                  {savingInfo ? 'Đang lưu...' : 'Lưu thông tin'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* ============ Đổi mật khẩu + Xóa tài khoản ============ */}
        <div className="col-md-6">
          <div className="card bg-dark border-secondary mb-4">
            <div className="card-body p-4">
              <h5 className="mb-4"><FaLock className="me-2" />Đổi mật khẩu</h5>

              <form onSubmit={handleChangePassword}>
                <div className="mb-3">
                  <label className="form-label fw-bold">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    className="form-control bg-dark text-white border-secondary"
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Mật khẩu mới</label>
                  <input
                    type="password"
                    className="form-control bg-dark text-white border-secondary"
                    placeholder="Ít nhất 8 ký tự"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-bold">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    className="form-control bg-dark text-white border-secondary"
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-outline-danger w-100" disabled={savingPassword}>
                  {savingPassword ? 'Đang lưu...' : 'Đổi mật khẩu'}
                </button>
              </form>
            </div>
          </div>

          <div className="card bg-dark border-danger">
            <div className="card-body p-4">
              <h5 className="mb-3 text-danger"><FaTrash className="me-2" />Xóa tài khoản</h5>
              <p className="text-muted small">
                Hành động này sẽ xóa vĩnh viễn tài khoản cùng toàn bộ đánh giá, bình luận,
                yêu thích liên quan. Không thể hoàn tác.
              </p>

              {!showDeleteBox ? (
                <button className="btn btn-danger" onClick={() => setShowDeleteBox(true)}>
                  Tôi muốn xóa tài khoản
                </button>
              ) : (
                <form onSubmit={handleDeleteAccount}>
                  <div className="mb-3">
                    <label className="form-label fw-bold">Nhập mật khẩu để xác nhận</label>
                    <input
                      type="password"
                      className="form-control bg-dark text-white border-danger"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-danger" disabled={deleting}>
                      {deleting ? 'Đang xóa...' : 'Xác nhận xóa vĩnh viễn'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => { setShowDeleteBox(false); setDeletePassword(''); }}
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
