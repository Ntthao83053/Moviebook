

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/api';
import TermsModal from "../components/TermsModal";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    confirmPassword: '',
    agree: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Kiểm tra họ tên
    if (formData.fullname.trim().length < 2) {
      toast.error("Họ tên phải có ít nhất 2 ký tự");
      return;
    }

    // Kiểm tra email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      toast.error("Email không hợp lệ");
      return;
    }

    // Kiểm tra mật khẩu mạnh
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!passwordRegex.test(formData.password)) {
      toast.error(
        "Mật khẩu phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt."
      );
      return;
    }

    // Kiểm tra xác nhận mật khẩu
    if (formData.password !== formData.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }

    // Kiểm tra điều khoản
    if (!formData.agree) {
      toast.error("Bạn phải đồng ý với điều khoản");
      return;
    }

    try {
      await api.post('/register', {
        fullname: formData.fullname.trim(),
        email: formData.email.trim(),
        password: formData.password
      });

      toast.success("Đăng ký thành công! Vui lòng đăng nhập.");
      navigate('/login');

    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Đăng ký thất bại. Email có thể đã tồn tại."
      );
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card bg-dark border-danger shadow">
            <div className="card-body p-5">

              <h2 className="text-center text-white mb-4">
                Đăng ký tài khoản
              </h2>

              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label className="form-label fw-bold text-white">
                    Họ và tên
                  </label>

                  <input
                    type="text"
                    name="fullname"
                    className="form-control bg-dark text-white"
                    placeholder="Nhập họ và tên đầy đủ (tối thiểu 2 ký tự)"
                    value={formData.fullname}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold text-white">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    className="form-control bg-dark text-white"
                    placeholder="Nhập địa chỉ email hợp lệ"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold text-white">
                    Mật khẩu
                  </label>

                  <input
                    type="password"
                    name="password"
                    className="form-control bg-dark text-white"
                    placeholder="Mật khẩu (ít nhất 8 ký tự)"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-bold text-white">
                    Xác nhận mật khẩu
                  </label>

                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control bg-dark text-white"
                    placeholder="Nhập lại mật khẩu"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                </div>

                {/* <div className="form-check mb-4">
                  <input
                    type="checkbox"
                    name="agree"
                    className="form-check-input"
                    checked={formData.agree}
                    onChange={handleChange}
                  />

                  <label className="form-check-label text-light">
                    Tôi đồng ý với{" "}
                    <span className="text-danger">
                     
                    </span>
                  </label>
                </div> */}
                <TermsModal />

                <button
                  type="submit"
                  className="btn btn-danger w-100 py-3 fw-bold"
                >
                  Đăng ký
                </button>

              </form>

              <p className="text-center mt-4 text-light">
                Đã có tài khoản?{" "}
                <Link
                  to="/login"
                  className="text-danger text-decoration-none"
                >
                  Đăng nhập
                </Link>
              </p>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

