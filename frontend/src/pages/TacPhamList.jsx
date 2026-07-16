import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaStar, FaSearch } from 'react-icons/fa';
import api from '../api/api';

const TacPhamList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const loai = searchParams.get('loai') || ''; // '' | 'phim' | 'sach'

  const [tacPhams, setTacPhams] = useState([]);
  const [theLoaiList, setTheLoaiList] = useState([]);
  const [q, setQ] = useState('');
  const [theLoaiId, setTheLoaiId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/theloai')
      .then((res) => setTheLoaiList(Array.isArray(res.data) ? res.data : []))
      .catch(() => setTheLoaiList([]));
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (loai) params.loai = loai;
      if (q) params.q = q;
      if (theLoaiId) params.the_loai_id = theLoaiId;

      const res = await api.get('/tacpham', { params });
      setTacPhams(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Không thể tải danh sách tác phẩm:', err);
      setTacPhams([]);
    } finally {
      setLoading(false);
    }
  }, [loai, q, theLoaiId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const title = loai === 'phim' ? 'Danh sách Phim' : loai === 'sach' ? 'Danh sách Sách' : 'Tất cả tác phẩm';

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <h2 className="mb-0">{title}</h2>

        <div className="d-flex gap-2 flex-wrap">
          <select
            className="form-select bg-dark text-white border-secondary"
            value={loai}
            onChange={(e) => setSearchParams(e.target.value ? { loai: e.target.value } : {})}
          >
            <option value="">Tất cả</option>
            <option value="phim">Phim</option>
            <option value="sach">Sách</option>
          </select>

          <select
            className="form-select bg-dark text-white border-secondary"
            value={theLoaiId}
            onChange={(e) => setTheLoaiId(e.target.value)}
          >
            <option value="">Mọi thể loại</option>
            {theLoaiList.map((tl) => (
              <option key={tl.id} value={tl.id}>{tl.ten}</option>
            ))}
          </select>

          <div className="input-group" style={{ minWidth: 240 }}>
            <span className="input-group-text bg-dark text-white border-secondary">
              <FaSearch />
            </span>
            <input
              type="text"
              className="form-control bg-dark text-white border-secondary"
              placeholder="Tên, tác giả, đạo diễn..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-brand"></div>
          <p className="text-muted">Đang tải dữ liệu...</p>
        </div>
      ) : (
        <div className="row g-4">
          {tacPhams.length > 0 ? (
            tacPhams.map((tp) => (
              <div className="col-md-3 col-sm-6" key={tp.id}>
                <Link to={`/tacpham/${tp.id}`} className="text-decoration-none">
                  <div className="movie-card rounded h-100">
                    <img
                      src={tp.anh_bia || 'https://picsum.photos/300/400'}
                      className="w-100"
                      style={{ height: '380px', objectFit: 'cover' }}
                      alt={tp.tieu_de}
                    />
                    <div className="p-3">
                      <span className="badge bg-secondary mb-2">
                        {tp.loai === 'phim' ? 'Phim' : 'Sách'}
                      </span>
                      <h5 className="text-white mb-1">{tp.tieu_de}</h5>
                      <p className="text-muted small mb-2">{tp.nguoi_sang_tao}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">{tp.nam_phat_hanh}</small>
                        <span className="text-warning">
                          <FaStar /> {tp.diem_trung_binh ?? '—'}
                          <small className="text-muted ms-1">({tp.so_luot_danh_gia})</small>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-5">
              <h5>Không tìm thấy tác phẩm nào phù hợp</h5>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TacPhamList;
