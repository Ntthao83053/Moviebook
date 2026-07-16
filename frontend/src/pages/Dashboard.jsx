import { useState, useEffect } from 'react';
import api from '../api/api';
import { FaUsers, FaFilm, FaBook, FaStar } from 'react-icons/fa';
import GenreStatsChart from '../components/GenreStatsChart';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total_users: 0,
    total_movies: 0,
    total_books: 0,
    total_danh_gia: 0,
    avg_rating: 0,
    top_tac_pham: []
  });
  const [genreStats, setGenreStats] = useState([]);

  useEffect(() => {

    api.get('/dashboard/stats')

      .then((res) => {

        console.log(res.data);

        setStats(res.data);

      })
      .catch(console.error);

    api.get('/theloai/thongke')
      .then((res) => {
        setGenreStats(res.data || []);
      })
      .catch((err) => {
        console.error(err);
      });

  }, []);
  console.log("stats =", stats);

  return (
    <div className="container py-5">
      <h2 className="mb-4">📊 Phân tích dữ liệu</h2>

      {/* Thống kê tổng quan */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="card bg-dark text-white border-danger h-100">
            <div className="card-body">
              <FaUsers size={30} className="text-danger mb-3" />
              <h4>{stats.total_users?.toLocaleString()}</h4>
              <p className="text-muted">Tổng người dùng</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-dark text-white border-danger h-100">
            <div className="card-body">
              <FaFilm size={30} className="text-danger mb-3" />
              <h4>{stats.total_movies}</h4>
              <p className="text-muted">Tổng phim</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-dark text-white border-danger h-100">
            <div className="card-body">
              <FaBook size={30} className="text-danger mb-3" />
              <h4>{stats.total_books}</h4>
              <p className="text-muted">Tổng sách</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-dark text-white border-danger h-100">
            <div className="card-body">
              <FaStar size={30} className="text-danger mb-3" />
              <h4>{stats.avg_rating}</h4>
              <p className="text-muted">Điểm trung bình ({stats.total_danh_gia} lượt)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Biểu đồ điểm trung bình theo thể loại */}
      <div className="card bg-dark border-danger mb-5">
        <div className="card-header bg-transparent border-danger">
          <h5 className="mb-0">Điểm trung bình theo thể loại</h5>
        </div>
        <div className="card-body">
          <GenreStatsChart data={genreStats} />
        </div>
      </div>

      {/* Top tác phẩm */}
      <div className="card bg-dark border-danger">
        <div className="card-header bg-transparent border-danger">
          <h5 className="mb-0">Top tác phẩm được đánh giá cao nhất</h5>
        </div>
        <div className="card-body">
          <table className="table table-dark table-hover mb-0">
            <thead>
              <tr>
                <th>Tác phẩm</th>
                <th>Loại</th>
                <th>Điểm</th>
                <th>Số lượt đánh giá</th>
              </tr>
            </thead>
            <tbody>
              {stats.top_tac_pham?.map((tp) => (
                <tr key={tp.id}>
                  <td>{tp.tieu_de}</td>
                  <td>{tp.loai === 'phim' ? 'Phim' : 'Sách'}</td>
                  <td className="text-warning fw-bold">{tp.diem_trung_binh}</td>
                  <td>{tp.so_luot_danh_gia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
