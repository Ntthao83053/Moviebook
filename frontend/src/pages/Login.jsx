import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import api from '../api/api';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post('/login', formData);

      login(res.data.user);
      toast.success('Đăng nhập thành công!');
      navigate('/');
    } catch (err) {
      toast.error('Email hoặc mật khẩu không đúng');
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card bg-dark border-danger shadow-lg rounded-4">
            <div className="card-body p-5">
              <h2 className="text-center fw-bold mb-5 text-white">
                Đăng nhập
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-bold">
                    Email
                  </label>

                  <input
                    type="email"
                    className="form-control bg-dark text-white border-secondary"
                    placeholder="Nhập email của bạn"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-bold">
                    Mật khẩu
                  </label>

                  <input
                    type="password"
                    className="form-control bg-dark text-white border-secondary"
                    placeholder="Nhập mật khẩu"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                    required
                  />

                  <div className="text-end mt-3">
                    <Link
                      to="/forgot-password"
                      className="text-danger text-decoration-none small"
                    >
                      Quên mật khẩu?
                    </Link>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-danger w-100 py-3 fw-semibold shadow mt-2"
                >
                  Đăng nhập
                </button>
              </form>

              <p className="text-center mt-4 mb-0 text-light">
                Chưa có tài khoản?{' '}
                <Link
                  to="/register"
                  className="text-danger fw-semibold text-decoration-none"
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;