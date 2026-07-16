import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus, FaTimes } from 'react-icons/fa';
import api from '../api/api';

// const EMPTY_TACPHAM = {
//   id: null,
//   loai: 'phim',
//   tieu_de: '',
//   nguoi_sang_tao: '',
//   nam_phat_hanh: '',
//   mo_ta: '',
//   anh_bia: '',
//   the_loai_ids: []
// };
const EMPTY_TACPHAM = {
  id: null,
  loai: "phim",
  tieu_de: "",
  nguoi_sang_tao: "",
  nam_phat_hanh: "",
  quoc_gia: "",
  ngon_ngu: "",
  thoi_luong: "",
  so_trang: "",
  nha_xuat_ban: "",
  mo_ta: "",
  anh_bia: "",
  the_loai_ids: [],
};

const AdminPage = () => {
  const [tab, setTab] = useState('tacpham'); // 'tacpham' | 'theloai'

  return (
    <div className="container py-5">
      <h2 className="mb-4">⚙️ Quản trị</h2>

      <ul className="nav nav-tabs border-secondary mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'tacpham' ? 'active bg-danger text-white' : 'text-white'}`}
            onClick={() => setTab('tacpham')}
          >
            Tác phẩm
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 'theloai' ? 'active bg-danger text-white' : 'text-white'}`}
            onClick={() => setTab('theloai')}
          >
            Thể loại
          </button>
        </li>
      </ul>

      {tab === 'tacpham' ? <TacPhamManager /> : <TheLoaiManager />}
    </div>
  );
};

// ============================================================
// QUẢN LÝ TÁC PHẨM
// ============================================================
const TacPhamManager = () => {
  const [list, setList] = useState([]);
  const [theLoaiList, setTheLoaiList] = useState([]);
  const [form, setForm] = useState(EMPTY_TACPHAM);
  const [showForm, setShowForm] = useState(false);
  const [filterLoai, setFilterLoai] = useState("tatca");
  const [loading, setLoading] = useState(true);
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tpRes, tlRes] = await Promise.all([
        api.get('/tacpham'),
        api.get('/theloai')
      ]);
      setList(Array.isArray(tpRes.data) ? tpRes.data : []);
      setTheLoaiList(Array.isArray(tlRes.data) ? tlRes.data : []);
    } catch (err) {
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openCreate = () => {
    setForm(EMPTY_TACPHAM);
    setShowForm(true);
  };

  const openEdit = async (tp) => {
    try {
      const res = await api.get(`/tacpham/${tp.id}`);
      const detail = res.data;
      setForm({
        id: detail.id,
        loai: detail.loai,
        tieu_de: detail.tieu_de,
        nguoi_sang_tao: detail.nguoi_sang_tao || '',
        nam_phat_hanh: detail.nam_phat_hanh || '',
        mo_ta: detail.mo_ta || '',
        anh_bia: detail.anh_bia || '',
        quoc_gia: detail.quoc_gia || "",
        ngon_ngu: detail.ngon_ngu || "",
        thoi_luong: detail.thoi_luong || "",
        so_trang: detail.so_trang || "",
        nha_xuat_ban: detail.nha_xuat_ban || "",
        the_loai_ids: (detail.the_loai || []).map((tl) => tl.id)
      });
      setShowForm(true);
    } catch (err) {
      toast.error('Không thể tải chi tiết tác phẩm');
    }

  };

  const toggleTheLoai = (id) => {
    setForm((f) => ({
      ...f,
      the_loai_ids: f.the_loai_ids.includes(id)
        ? f.the_loai_ids.filter((x) => x !== id)
        : [...f.the_loai_ids, id]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.tieu_de.trim()) {
      toast.error("Nhập tên tác phẩm");
      return;
    }

    if (!form.nguoi_sang_tao.trim()) {
      toast.error(
        form.loai === "phim"
          ? "Nhập đạo diễn"
          : "Nhập tác giả"
      );
      return;
    }

    if (!form.nam_phat_hanh) {
      toast.error("Nhập năm phát hành");
      return;
    }

    if (!form.quoc_gia.trim()) {
      toast.error("Nhập quốc gia");
      return;
    }

    if (!form.ngon_ngu.trim()) {
      toast.error("Nhập ngôn ngữ");
      return;
    }

    if (!form.anh_bia.trim()) {
      toast.error("Nhập URL ảnh");
      return;
    }

    if (form.loai === "phim" && !form.thoi_luong) {
      toast.error("Nhập thời lượng");
      return;
    }

    if (form.loai === "sach" && !form.so_trang) {
      toast.error("Nhập số trang");
      return;
    }



    try {
      if (form.id) {
        await api.put(`/tacpham/${form.id}`, form);
        toast.success('Đã cập nhật tác phẩm!');
      } else {
        await api.post('/tacpham', form);
        toast.success('Đã tạo tác phẩm mới!');
      }
      setShowForm(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể lưu tác phẩm');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa tác phẩm này? Toàn bộ đánh giá và bình luận liên quan cũng sẽ bị xóa.')) return;
    try {
      await api.delete(`/tacpham/${id}`);
      toast.success('Đã xóa tác phẩm!');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xóa tác phẩm');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-end mb-3">
        <div className="d-flex justify-content-between align-items-center mb-3">

          <select

            className="form-select"

            style={{ width: 200 }}

            value={filterLoai}

            onChange={(e) => setFilterLoai(e.target.value)}

          >

            <option value="tatca">Tất cả</option>

            <option value="phim">Phim</option>

            <option value="sach">Sách</option>

          </select>

        </div>
        <button className="btn btn-danger" onClick={openCreate}>
          <FaPlus className="me-2" /> Thêm tác phẩm
        </button>
      </div>

      {showForm && (
        <div className="card bg-dark border-danger mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">{form.id ? 'Sửa tác phẩm' : 'Tác phẩm mới'}</h5>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setShowForm(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Loại</label>
                <select
                  className="form-select bg-dark text-white border-secondary"
                  value={form.loai}
                  onChange={(e) => setForm({ ...form, loai: e.target.value })}
                >
                  <option value="phim">Phim</option>
                  <option value="sach">Sách</option>
                </select>
              </div>
              <div className="col-md-9">
                <label className="form-label">Tiêu đề *</label>
                <input
                  className="form-control bg-dark text-white border-secondary"
                  value={form.tieu_de}
                  onChange={(e) => setForm({ ...form, tieu_de: e.target.value })}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">{form.loai === 'phim' ? 'Đạo diễn' : 'Tác giả'}</label>
                <input
                  className="form-control bg-dark text-white border-secondary"
                  value={form.nguoi_sang_tao}
                  onChange={(e) => setForm({ ...form, nguoi_sang_tao: e.target.value })}
                />
              </div>
              {/* <div className="col-md-3">
                <label className="form-label">Năm phát hành</label>
                <input
                  type="number"
                  className="form-control bg-dark text-white border-secondary"
                  value={form.nam_phat_hanh}
                  onChange={(e) => setForm({ ...form, nam_phat_hanh: e.target.value })}
                />
              </div> */}
              <div className="col-md-3">
                <label className="form-label">Năm phát hành</label>
                <input
                  type="number"
                  className="form-control bg-dark text-white border-secondary"
                  value={form.nam_phat_hanh}
                  onChange={(e) => setForm({ ...form, nam_phat_hanh: e.target.value })}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Quốc gia</label>
                <input
                  className="form-control bg-dark text-white border-secondary"
                  value={form.quoc_gia}
                  onChange={(e) =>
                    setForm({ ...form, quoc_gia: e.target.value })
                  }
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Ngôn ngữ</label>
                <input
                  className="form-control bg-dark text-white border-secondary"
                  value={form.ngon_ngu}
                  onChange={(e) =>
                    setForm({ ...form, ngon_ngu: e.target.value })
                  }
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">URL ảnh bìa</label>
                <input
                  className="form-control bg-dark text-white border-secondary"
                  value={form.anh_bia}
                  onChange={(e) =>
                    setForm({ ...form, anh_bia: e.target.value })
                  }
                />
              </div>
              {form.anh_bia && (
                <div className="col-md-3">
                  <label className="form-label">Xem trước</label>

                  <img
                    src={form.anh_bia}
                    alt="preview"
                    className="img-fluid rounded border border-secondary"
                    style={{
                      width: "100%",
                      height: 220,
                      objectFit: "cover"
                    }}
                  />
                </div>
              )}

              {form.loai === "phim" && (
                <div className="col-md-3">
                  <label className="form-label">Thời lượng (phút)</label>
                  <input
                    type="number"
                    className="form-control bg-dark text-white border-secondary"
                    value={form.thoi_luong}
                    onChange={(e) =>
                      setForm({ ...form, thoi_luong: e.target.value })
                    }
                  />
                </div>
              )}

              {form.loai === "sach" && (
                <>
                  <div className="col-md-3">
                    <label className="form-label">Số trang</label>
                    <input
                      type="number"
                      className="form-control bg-dark text-white border-secondary"
                      value={form.so_trang}
                      onChange={(e) =>
                        setForm({ ...form, so_trang: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Nhà xuất bản</label>
                    <input
                      className="form-control bg-dark text-white border-secondary"
                      value={form.nha_xuat_ban}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          nha_xuat_ban: e.target.value,
                        })
                      }
                    />
                  </div>
                </>
              )}

              <div className="col-12">
                <label className="form-label">Mô tả</label>
                <textarea
                  className="form-control bg-dark text-white border-secondary"
                  rows={3}
                  value={form.mo_ta}
                  onChange={(e) => setForm({ ...form, mo_ta: e.target.value })}
                />
              </div>

              <div className="col-12">
                <label className="form-label d-block">Thể loại</label>
                {theLoaiList.map((tl) => (
                  <button
                    type="button"
                    key={tl.id}
                    className={`btn btn-sm me-2 mb-2 ${form.the_loai_ids.includes(tl.id) ? 'btn-danger' : 'btn-outline-secondary'}`}
                    onClick={() => toggleTheLoai(tl.id)}
                  >
                    {tl.ten}
                  </button>
                ))}
              </div>

              <div className="col-12">
                <button className="btn btn-danger px-4">{form.id ? 'Lưu thay đổi' : 'Tạo mới'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-4"><div className="spinner-brand"></div><p className="text-muted">Đang tải dữ liệu...</p></div>
      ) : (
        <table className="table table-dark table-hover align-middle">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tiêu đề</th>
              <th>Loại</th>
              <th>Quốc gia</th>
              <th>Ngôn ngữ</th>
              <th>Năm</th>
              <th>Điểm TB</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list
              .filter((tp) => {

                if (filterLoai === "tatca") return true;

                return tp.loai === filterLoai;

              })
              .map((tp) => (
                <tr key={tp.id}>
                  <td style={{ width: 80 }}>
                    <img
                      src={tp.anh_bia || "https://picsum.photos/80/120"}
                      alt={tp.tieu_de}
                      style={{
                        width: 60,
                        height: 80,
                        objectFit: "cover",
                        borderRadius: 6
                      }}
                    />
                  </td>
                  <td>{tp.tieu_de}</td>
                  <td>{tp.loai === 'phim' ? 'Phim' : 'Sách'}</td>
                  <td>{tp.quoc_gia || '—'}</td>
                  <td>{tp.ngon_ngu || '—'}</td>
                  <td>{tp.nam_phat_hanh || '—'}</td>
                  <td className="text-warning">{tp.diem_trung_binh ?? '—'}</td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-info me-2" onClick={() => openEdit(tp)}>
                      <FaEdit />
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(tp.id)}>
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// ============================================================
// QUẢN LÝ THỂ LOẠI
// ============================================================
const TheLoaiManager = () => {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ id: null, ten: '', mo_ta: '' });
  const [loading, setLoading] = useState(true);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/theloai');
      setList(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error('Không thể tải danh sách thể loại');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchList(); }, [fetchList]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.ten.trim()) {
      toast.error('Vui lòng nhập tên thể loại');
      return;
    }

    try {
      if (form.id) {
        await api.put(`/theloai/${form.id}`, form);
        toast.success('Đã cập nhật thể loại!');
      } else {
        await api.post('/theloai', form);
        toast.success('Đã tạo thể loại mới!');
      }
      setForm({ id: null, ten: '', mo_ta: '' });
      fetchList();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể lưu thể loại');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa thể loại này? Các tác phẩm gắn thể loại này sẽ mất liên kết (không bị xóa).')) return;
    try {
      await api.delete(`/theloai/${id}`);
      toast.success('Đã xóa thể loại!');
      fetchList();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xóa thể loại');
    }
  };

  return (
    <div>
      <div className="card bg-dark border-danger mb-4">
        <div className="card-body">
          <h5 className="mb-3">{form.id ? 'Sửa thể loại' : 'Thể loại mới'}</h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-4">
              <input
                className="form-control bg-dark text-white border-secondary"
                placeholder="Tên thể loại"
                value={form.ten}
                onChange={(e) => setForm({ ...form, ten: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <input
                className="form-control bg-dark text-white border-secondary"
                placeholder="Mô tả (tùy chọn)"
                value={form.mo_ta}
                onChange={(e) => setForm({ ...form, mo_ta: e.target.value })}
              />
            </div>
            <div className="col-md-2 d-flex gap-2">
              <button className="btn btn-danger w-100">{form.id ? 'Lưu' : 'Thêm'}</button>
              {form.id && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setForm({ id: null, ten: '', mo_ta: '' })}
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4"><div className="spinner-brand"></div><p className="text-muted">Đang tải dữ liệu...</p></div>
      ) : (
        <table className="table table-dark table-hover align-middle">
          <thead>
            <tr>
              <th>Tên</th>
              <th>Mô tả</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((tl) => (
              <tr key={tl.id}>
                <td>{tl.ten}</td>
                <td className="text-muted">{tl.mo_ta}</td>
                <td className="text-end">
                  <button
                    className="btn btn-sm btn-outline-info me-2"
                    onClick={() => setForm({ id: tl.id, ten: tl.ten, mo_ta: tl.mo_ta || '' })}
                  >
                    <FaEdit />
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(tl.id)}>
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminPage;
