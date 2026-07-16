import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaKey } from 'react-icons/fa';
import api from '../api/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoOtp, setDemoOtp] = useState(null); // OTP hiển thị trực tiếp (dành cho admin)
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setDemoOtp(null);

    try {
      const res = await api.post('/forgot-password', { email });

      if (res.data?.demo_mode) {
        // Tài khoản admin: OTP hiển thị ngay trên màn hình, không gửi email
        setDemoOtp(res.data.otp);
        toast.info('Tài khoản quản trị viên: mã OTP hiển thị ngay bên dưới');
      } else {
        toast.success('Đã gửi mã OTP tới email của bạn. Vui lòng kiểm tra hộp thư.');
        navigate(`/reset-password?email=${encodeURIComponent(email)}`);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Không thể gửi yêu cầu, vui lòng thử lại'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card bg-dark border-danger">
            <div className="card-body p-5">
              <h2 className="text-center mb-2">
                <FaKey className="text-danger mb-2" />
              </h2>
              <h2 className="text-center mb-4">Quên mật khẩu</h2>
              <p className="text-muted text-center mb-4">
                Nhập email đã đăng ký, chúng tôi sẽ gửi mã OTP để đặt lại mật khẩu.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-bold">Email</label>
                  <input
                    type="email"
                    className="form-control bg-dark text-white border-secondary"
                    placeholder="Nhập email của bạn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-danger w-100 py-3" disabled={loading}>
                  {loading ? 'Đang gửi...' : 'Gửi mã OTP'}
                </button>
              </form>

              {demoOtp && (
                <div className="alert alert-warning mt-4 text-center">
                  <div className="small mb-1">
                    Chế độ demo (tài khoản quản trị viên) — mã OTP của bạn:
                  </div>
                  <div className="fs-3 fw-bold" style={{ letterSpacing: '6px' }}>
                    {demoOtp}
                  </div>
                  <button
                    className="btn btn-sm btn-outline-dark mt-2"
                    onClick={() =>
                      navigate(`/reset-password?email=${encodeURIComponent(email)}`)
                    }
                  >
                    Tiếp tục đặt lại mật khẩu
                  </button>
                </div>
              )}

              <p className="text-center mt-4">
                <Link to="/login" className="text-danger">Quay lại đăng nhập</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
