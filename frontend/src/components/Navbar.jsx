import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useContext, useState } from 'react'
import { AuthContext } from '../context/AuthContext'
import { FaFilm, FaBook, FaChartBar, FaUserCircle, FaSignOutAlt, FaCog, FaBars, FaTimes } from 'react-icons/fa'

const Navbar = () => {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active-link' : ''}`

  const NavItems = ({ onNavigate }) => (
    <>
      <NavLink className={linkClass} to="/tacpham?loai=phim" onClick={onNavigate}><FaFilm /> Phim</NavLink>
      <NavLink className={linkClass} to="/tacpham?loai=sach" onClick={onNavigate}><FaBook /> Sách</NavLink>
      <NavLink className={linkClass} to="/dashboard" onClick={onNavigate}><FaChartBar /> Phân tích</NavLink>
      {user?.role === 'admin' && (
        <NavLink className={linkClass} to="/admin" onClick={onNavigate}><FaCog /> Quản trị</NavLink>
      )}
      {user ? (
        <>
          <NavLink className={linkClass} to="/profile" onClick={onNavigate}>
            <FaUserCircle /> {user.fullname?.split(' ')[0] || 'User'}
          </NavLink>
          <button onClick={handleLogout} className="btn btn-outline-danger btn-sm">
            <FaSignOutAlt /> Thoát
          </button>
        </>
      ) : (
        <Link to="/login" className="btn btn-danger btn-sm" onClick={onNavigate}>Đăng nhập</Link>
      )}
    </>
  )

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold fs-3" to="/" onClick={() => setOpen(false)}>
          🎬 Movie<span className="brand-accent">Book</span>
        </Link>

        <button
          className="navbar-toggler-custom d-lg-none"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>

        <div className="d-none d-lg-flex align-items-center gap-2 ms-auto">
          <NavItems onNavigate={() => {}} />
        </div>

        {open && (
          <div className="nav-collapse-mobile d-lg-none w-100">
            <NavItems onNavigate={() => setOpen(false)} />
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
