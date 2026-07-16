import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart } from 'react-icons/fa';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { FaUserCircle, FaSignOutAlt, FaCog } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { getAvatarUrl } from '../utils/format';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const res = await api.get("/favorites");
        setFavorites(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    if (user) {
      loadFavorites();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h3>Vui lòng đăng nhập để xem hồ sơ cá nhân</h3>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card bg-dark border-danger">
            <div className="card-body p-5 text-center">
              <div className="mb-4">
                {getAvatarUrl(user.avatar) ? (
                  <img
                    src={getAvatarUrl(user.avatar)}
                    alt="avatar"
                    className="rounded-circle"
                    style={{ width: 120, height: 120, objectFit: 'cover' }}
                  />
                ) : (
                  <FaUserCircle size={120} className="text-secondary" />
                )}
              </div>

              <h3 className="mb-2">{user.fullname}</h3>
              <p className="text-muted mb-4">{user.email}</p>

              <div className="d-flex justify-content-center gap-3 mb-4">
                <span className="badge bg-success fs-6 px-3 py-2">Thành viên</span>
                {user.role === 'admin' && <span className="badge bg-danger fs-6 px-3 py-2">Quản trị viên</span>}
              </div>

              <div className="d-flex gap-2">
                <Link to="/account/settings" className="btn btn-outline-light w-100 py-3">
                  <FaCog className="me-2" />
                  Cài đặt tài khoản
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn btn-outline-danger w-100 py-3"
                >
                  <FaSignOutAlt className="me-2" />
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <hr className="my-5" />

      <h3 className="mb-4">
        <FaHeart className="text-danger me-2" />
        Danh sách yêu thích
      </h3>

      <div className="row g-4">

        {favorites.length > 0 ? (

          favorites.map((tp) => (

            <div className="col-md-3" key={tp.id}>

              <Link
                to={`/tacpham/${tp.id}`}
                className="text-decoration-none"
              >

                <div className="movie-card rounded h-100">

                  <img
                    src={tp.anh_bia || "https://picsum.photos/300/400"}
                    className="w-100"
                    style={{
                      height: 260,
                      objectFit: "cover"
                    }}
                    alt={tp.tieu_de}
                  />

                  <div className="p-3">

                    <h6 className="text-white">

                      {tp.tieu_de}

                    </h6>

                    <small className="text-warning">

                      ⭐ {tp.diem_trung_binh ?? "--"}

                    </small>

                  </div>

                </div>

              </Link>

            </div>

          ))

        ) : (

          <div className="col-12">

            <div className="alert alert-secondary">

              Bạn chưa có tác phẩm yêu thích.

            </div>

          </div>

        )}

      </div>
    </div>
  );
};

export default Profile;