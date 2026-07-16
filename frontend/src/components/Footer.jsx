import { Link } from 'react-router-dom'
import { FaFilm, FaBook, FaFacebook, FaGithub, FaEnvelope, FaHeart } from 'react-icons/fa'

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h4 className="footer-brand mb-3">🎬 MovieBook</h4>
            <p className="small mb-3" style={{ maxWidth: '320px' }}>
              Nền tảng đánh giá phim &amp; sách — khám phá, chấm điểm và chia sẻ
              cảm nhận của bạn về những tác phẩm yêu thích.
            </p>
            <div className="d-flex gap-2 footer-social">
              <a href="#" aria-label="Facebook"><FaFacebook /></a>
              <a href="#" aria-label="Github"><FaGithub /></a>
              <a href="#" aria-label="Email"><FaEnvelope /></a>
            </div>
          </div>

          <div className="col-6 col-md-2">
            <h6 className="text-white mb-3">Khám phá</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/tacpham?loai=phim"><FaFilm className="me-2" />Phim</Link></li>
              <li><Link to="/tacpham?loai=sach"><FaBook className="me-2" />Sách</Link></li>
              <li><Link to="/dashboard">Phân tích</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-3">
            <h6 className="text-white mb-3">Tài khoản</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/login">Đăng nhập</Link></li>
              <li><Link to="/register">Đăng ký</Link></li>
              <li><Link to="/profile">Hồ sơ cá nhân</Link></li>
              <li><Link to="/account/settings">Cài đặt tài khoản</Link></li>
            </ul>
          </div>

          <div className="col-md-3">
            <h6 className="text-white mb-3">Về dự án</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li>Đồ án môn học — MovieBook</li>
              <li>React + Vite · PHP API</li>
            </ul>
          </div>
        </div>

        <hr className="my-4" style={{ borderColor: 'var(--border)' }} />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small">
          <span>© {year} MovieBook. All rights reserved.</span>
          <span className="d-flex align-items-center gap-1">
            Made with <FaHeart style={{ color: 'var(--primary)' }} /> in Vietnam
          </span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
