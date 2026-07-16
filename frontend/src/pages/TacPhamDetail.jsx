import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FaStar,
  FaGlobeAsia,
  FaLanguage,
  FaClock,
  FaBook,
  FaHeart,
  FaRegHeart
} from "react-icons/fa";
import api from '../api/api';
import RatingStars from '../components/RatingStars';
import CommentTree from '../components/CommentTree';
import RatingTrendChart from '../components/RatingTrendChart';

const TacPhamDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [tacPham, setTacPham] = useState(null);
  const [myRating, setMyRating] = useState(0);
  const [comments, setComments] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [trend, setTrend] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [showFull, setShowFull] = useState(false);
  const [favorite, setFavorite] = useState(false);

  const fetchAll = useCallback(async () => {
    try {

      const [tpRes, cmtRes, simRes, trendRes] = await Promise.all([
        api.get(`/tacpham/${id}`),
        api.get(`/binhluan/${id}`),
        api.get(`/tacpham/${id}/similar`),
        api.get(`/tacpham/${id}/trend`)
      ]);

      setTacPham(tpRes.data);
      setComments(cmtRes.data || []);
      setSimilar(simRes.data || []);
      setTrend(trendRes.data || []);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  }, [id]);

  useEffect(() => {

    fetchAll();

  }, [fetchAll]);

  useEffect(() => {


    if (!user) return;

    api.get(`/danhgia/${id}/me`)
      .then(res => setMyRating(res.data?.diem || 0))
      .catch((err) => { });
    if (!user) return;
    api.get(`/favorites/check/${id}`)
      .then((res) => {

        console.log("CHECK =", res.data);

        setFavorite(res.data.favorite);

      })
      .catch((err) => {

        console.log(err.response);

        setFavorite(false);

      });


  }, [id, user]);

  const handleRate = async (diem) => {

    if (!user) {
      toast.error("Bạn phải đăng nhập.");
      return;
    }

    try {

      await api.post("/danhgia", {

        tac_pham_id: id,
        diem

      });

      setMyRating(diem);

      toast.success("Đánh giá thành công.");

      fetchAll();

    } catch (err) {

      toast.error(err.response?.data?.message || "Không thể đánh giá.");

    }

  };

  const handleComment = async (e) => {


    e.preventDefault();

    if (!user) {

      toast.error("Bạn phải đăng nhập.");

      return;

    }

    if (!newComment.trim()) return;

    try {

      await api.post("/binhluan", {

        tac_pham_id: id,

        noi_dung: newComment

      });

      setNewComment("");

      toast.success("Đăng bình luận thành công.");

      fetchAll();

    } catch (err) {

      toast.error(err.response?.data?.message || "Không thể bình luận.");

    }

  };

  const handleFavorite = async () => {

    console.log("favorite hiện tại:", favorite);

    if (!user) {
      toast.error("Bạn phải đăng nhập!");
      return;
    }

    try {

      if (favorite) {

        console.log("Gọi DELETE");

        await api.delete(`/favorites/${id}`);

        setFavorite(false);

        toast.success("Đã xóa khỏi yêu thích");

      } else {

        console.log("Gọi POST");

        await api.post("/favorites", {
          tac_pham_id: id
        });

        setFavorite(true);

        toast.success("Đã thêm vào yêu thích");
      }

    } catch (err) {

      console.log(err.response);

      toast.error(err.response?.data?.message || "Có lỗi xảy ra");

    }

  };
  console.log("favorite =", favorite);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-brand"></div>
        <p className="text-muted">Đang tải dữ liệu...</p>
      </div>
    );

  if (!tacPham)
    return <div className="text-center py-5">Không tìm thấy tác phẩm.</div>;

  return (


    <div className="container py-5">

      <div className="row g-5">

        <div className="col-lg-4">

          <img

            src={tacPham.anh_bia || "https://picsum.photos/400/600"}

            alt={tacPham.tieu_de}

            className="img-fluid rounded shadow"

          />

        </div>

        <div className="col-lg-8">

          <span className="badge bg-danger mb-3">

            {tacPham.loai === "phim" ? "PHIM" : "SÁCH"}

          </span>

          <h1 className="fw-bold">

            {tacPham.tieu_de}

          </h1>

          <div className="mb-4">

            <span className="text-warning fs-4">

              <FaStar />

              {" "}

              {tacPham.diem_trung_binh ?? "--"}

            </span>

            <span className="ms-3 text-muted">

              ({tacPham.so_luot_danh_gia} lượt đánh giá)

            </span>

          </div>

          <div className="row">

            <div className="col-md-6">

              <p>

                <strong>

                  {tacPham.loai === "phim"

                    ? "Đạo diễn"

                    : "Tác giả"}

                </strong>

                <br />

                {tacPham.nguoi_sang_tao}

              </p>

              <p>

                <strong>Năm phát hành</strong>

                <br />

                {tacPham.nam_phat_hanh}

              </p>

              <p>

                <FaGlobeAsia className="me-2 text-danger" />

                {tacPham.quoc_gia || "Đang cập nhật"}

              </p>

              <p>

                <FaLanguage className="me-2 text-danger" />

                {tacPham.ngon_ngu || "Đang cập nhật"}

              </p>

            </div>

            <div className="col-md-6">

              {

                tacPham.loai === "phim"

                  ?

                  <p>

                    <FaClock className="me-2 text-danger" />

                    {tacPham.thoi_luong

                      ? `${tacPham.thoi_luong} phút`

                      : "Đang cập nhật"}

                  </p>

                  :

                  <>

                    <p>

                      <FaBook className="me-2 text-danger" />

                      {tacPham.so_trang || "Đang cập nhật"} trang

                    </p>

                    <p>

                      <strong>Nhà xuất bản</strong>

                      <br />

                      {tacPham.nha_xuat_ban || "Đang cập nhật"}

                    </p>

                  </>

              }

            </div>

          </div>

          <hr />

          <h5>Thể loại</h5>

          <div className="mb-4">

            {

              tacPham.the_loai?.map((tl) => (

                <span

                  key={tl.id}

                  className="badge bg-secondary me-2 mb-2"

                >

                  {tl.ten}

                </span>

              ))

            }

          </div>

          <h4>Giới thiệu</h4>

          <p className="lead">

            {/* {

              showFull

                ? tacPham.mo_ta

                : `${tacPham.mo_ta?.substring(0, 300)}...`

            } */}
            {
              tacPham.mo_ta?.length > 300
                ? (
                  showFull
                    ? tacPham.mo_ta
                    : tacPham.mo_ta.substring(0, 300) + "..."
                )
                : tacPham.mo_ta
            }

          </p>

          {

            tacPham.mo_ta?.length > 300 &&

            <button

              className="btn btn-outline-danger mb-4"

              onClick={() => setShowFull(!showFull)}

            >

              {showFull ? "Thu gọn" : "Đọc thêm"}

            </button>

          }

          <div className="mb-4">

            <h4>

              Đánh giá của bạn

            </h4>

            <RatingStars

              value={myRating}

              onRate={handleRate}

            />
            <div className="mt-3 d-flex gap-2">

              <button

                className={favorite ? "btn btn-danger" : "btn btn-outline-danger"}

                onClick={handleFavorite}

              >

                {favorite ? <FaHeart /> : <FaRegHeart />}

                {" "}

                {favorite

                  ? "Đã yêu thích"

                  : "Thêm vào yêu thích"}

              </button>

            </div>

            {

              !user &&

              <small className="text-danger">

                * Đăng nhập để đánh giá

              </small>

            }

          </div>

          <button

            className="btn btn-outline-light"

            onClick={() => navigate(-1)}

          >

            ← Trở về

          </button>

        </div>

      </div>
      {/* Xu hướng đánh giá */}
      {trend.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-4">📈 Xu hướng đánh giá</h3>

          <div className="card bg-dark border-secondary shadow-sm p-4">
            <RatingTrendChart data={trend} />
          </div>
        </div>
      )}

      {/* Bình luận */}
      <div className="mt-5">

        <h3 className="mb-4">
          💬 Bình luận
        </h3>

        <form
          onSubmit={handleComment}
          className="d-flex gap-2 mb-4"
        >

          <input

            type="text"

            className="form-control bg-dark text-white border-secondary"

            placeholder={
              user
                ? "Viết bình luận của bạn..."
                : "Đăng nhập để bình luận"
            }

            value={newComment}

            onChange={(e) => setNewComment(e.target.value)}

            disabled={!user}

          />

          <button

            className="btn btn-danger"

            disabled={!user}

          >

            Gửi

          </button>

        </form>

        <CommentTree

          comments={comments}

          tacPhamId={id}

          onPosted={fetchAll}

        />

      </div>

      {/* Gợi ý */}
      {

        similar.length > 0 &&

        <div className="mt-5">

          <h3 className="mb-4">

            🎬 Có thể bạn cũng thích

          </h3>

          <div className="row g-4">

            {

              similar.map(tp => (

                <div

                  className="col-lg-3 col-md-4 col-sm-6"

                  key={tp.id}

                >

                  <Link

                    to={`/tacpham/${tp.id}`}

                    className="text-decoration-none"

                  >

                    <div className="movie-card rounded h-100 shadow">

                      <img

                        src={

                          tp.anh_bia ||

                          "https://picsum.photos/300/400"

                        }

                        alt={tp.tieu_de}

                        className="w-100"

                        style={{

                          height: "260px",

                          objectFit: "cover"

                        }}

                      />

                      <div className="p-3">

                        <h6 className="text-white">

                          {tp.tieu_de}

                        </h6>

                        <div className="text-warning">

                          <FaStar />

                          {" "}

                          {tp.diem_trung_binh ?? "--"}

                        </div>

                        <small className="text-muted">

                          {tp.nam_phat_hanh}

                        </small>

                      </div>

                    </div>

                  </Link>

                </div>

              ))

            }

          </div>

        </div>

      }

    </div>

  );

};

export default TacPhamDetail;