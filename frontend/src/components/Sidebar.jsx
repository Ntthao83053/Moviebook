import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaFilm, FaBook, FaChartBar, FaUser } from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: <FaHome />, label: 'Trang chủ' },
    { path: '/tacpham?loai=phim', icon: <FaFilm />, label: 'Phim' },
    { path: '/tacpham?loai=sach', icon: <FaBook />, label: 'Sách' },
    { path: '/dashboard', icon: <FaChartBar />, label: 'Phân tích' },
    { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' },
  ];

  return (
    <div className="bg-dark border-end border-danger" style={{ width: '250px', minHeight: '100vh' }}>
      <div className="p-4">
        <h5 className="text-danger mb-4">MENU</h5>
        <ul className="nav flex-column">
          {menuItems.map((item) => (
            <li className="nav-item mb-2" key={item.path}>
              <Link
                to={item.path}
                className={`nav-link d-flex align-items-center gap-3 ${location.pathname === item.path ? 'active text-danger' : 'text-light'}`}
              >
                {item.icon}
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;