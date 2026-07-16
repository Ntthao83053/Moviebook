// import { Link } from 'react-router-dom';
// import { useEffect, useState } from 'react';
// import { FaPlay, FaStar } from 'react-icons/fa';
// import api from '../api/api';

// const Home = () => {
//   const [list, setList] = useState([]);

//   useEffect(() => {
//     api.get('/tacpham', { params: { loai: 'phim' } })
//       .then((res) => setList(Array.isArray(res.data) ? res.data : []))
//       .catch(() => setList([]));
//   }, []);

//   const featured = list[0];
//   const [page, setPage] = useState(1);

//   const pageSize = 8;

//   return (
//     <div>
//       {/* Hero Banner */}
//       <div
//         className="hero d-flex align-items-center text-white"
//         style={{ backgroundImage: `url(${featured?.anh_bia || 'https://picsum.photos/1920/1080'})` }}
//       >
//         <div className="container position-relative">
//           <div className="col-lg-7">
//             <h1 className="display-2 fw-bold mb-3">{featured?.tieu_de || 'MovieBook'}</h1>
//             <div className="d-flex align-items-center gap-3 mb-4">
//               <span className="badge bg-danger fs-5 px-3 py-2">{featured?.nam_phat_hanh || ''}</span>
//               <span className="fs-4"><FaStar className="text-warning" /> {featured?.diem_trung_binh ?? '—'}</span>
//             </div>
//             <p className="lead mb-4 fs-5" style={{ maxWidth: '600px' }}>{featured?.mo_ta}</p>

//             <div className="d-flex gap-3">
//               {featured && (
//                 <Link to={`/tacpham/${featured.id}`} className="btn btn-danger btn-lg px-5 py-3">
//                   <FaPlay className="me-2" /> Xem chi tiết
//                 </Link>
//               )}
//               <Link to="/tacpham?loai=phim" className="btn btn-outline-light btn-lg px-5 py-3">Danh sách phim</Link>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Phim nổi bật */}
//       <div className="container py-5">
//         <h2 className="section-title text-white mb-4">Phim Nổi Bật</h2>
//         <div className="row g-4">
//           {list.map((tp) => (
//             <div className="col-md-4" key={tp.id}>
//               <div className="movie-card rounded h-100">
//                 <img
//                   src={tp.anh_bia || 'https://picsum.photos/300/420'}
//                   className="card-img-top"
//                   style={{ height: '300px', objectFit: 'cover' }}
//                   alt={tp.tieu_de}
//                 />
//                 <div className="card-body">
//                   <h5>{tp.tieu_de}</h5>
//                   <p className="text-muted small">{tp.nam_phat_hanh} • {tp.ten_the_loai}</p>
//                   <div className="d-flex justify-content-between">
//                     <span className="text-warning">⭐ {tp.diem_trung_binh ?? '—'}</span>
//                     <Link to={`/tacpham/${tp.id}`} className="text-danger">Chi tiết →</Link>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Home;
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaPlay, FaStar } from "react-icons/fa";
import api from "../api/api";

const Home = () => {
  const [movieList, setMovieList] = useState([]);
  const [bookList, setBookList] = useState([]);

  const [moviePage, setMoviePage] = useState(1);
  const [bookPage, setBookPage] = useState(1);

  const pageSize = 8;

  useEffect(() => {
    api
      .get("/tacpham", {
        params: { loai: "phim" },
      })
      .then((res) =>
        setMovieList(Array.isArray(res.data) ? res.data : [])
      )
      .catch(() => setMovieList([]));

    api
      .get("/tacpham", {
        params: { loai: "sach" },
      })
      .then((res) =>
        setBookList(Array.isArray(res.data) ? res.data : [])
      )
      .catch(() => setBookList([]));
  }, []);

  const featured = movieList[0];

  // ===== PHIM =====
  const topMovies = movieList.slice(0, 3);
  const otherMovies = movieList.slice(3);

  const totalMoviePages = Math.ceil(
    otherMovies.length / pageSize
  );

  const currentMovies = otherMovies.slice(
    (moviePage - 1) * pageSize,
    moviePage * pageSize
  );

  // ===== SÁCH =====
  const topBooks = bookList.slice(0, 3);
  const otherBooks = bookList.slice(3);

  const totalBookPages = Math.ceil(
    otherBooks.length / pageSize
  );

  const currentBooks = otherBooks.slice(
    (bookPage - 1) * pageSize,
    bookPage * pageSize
  );
  return (
    <div>

      {/* Hero Banner */}
      <div
        className="hero d-flex align-items-center text-white"
        style={{
          backgroundImage: `url(${featured?.anh_bia || "https://picsum.photos/1920/1080"})`,
        }}
      >
        <div className="container position-relative">

          <div className="col-lg-7">

            <h1 className="display-2 fw-bold mb-3">
              {featured?.tieu_de || "MovieBook"}
            </h1>

            <div className="d-flex align-items-center gap-3 mb-4">

              <span className="badge bg-danger fs-5 px-3 py-2">
                {featured?.nam_phat_hanh}
              </span>

              <span className="fs-4">
                <FaStar className="text-warning" />{" "}
                {featured?.diem_trung_binh ?? "—"}
              </span>

            </div>

            <p
              className="lead mb-4 fs-5"
              style={{ maxWidth: "650px" }}
            >
              {featured?.mo_ta}
            </p>

            <div className="d-flex gap-3">

              {featured && (
                <Link
                  to={`/tacpham/${featured.id}`}
                  className="btn btn-danger btn-lg"
                >
                  <FaPlay className="me-2" />
                  Xem chi tiết
                </Link>
              )}

              <Link
                to="/tacpham?loai=phim"
                className="btn btn-outline-light btn-lg"
              >
                Danh sách phim
              </Link>

            </div>

          </div>

        </div>

      </div>


      {/* TOP 3 PHIM */}

      <div className="container py-5">

        <h2 className="section-title text-white mb-4">

          🔥 Top 3 Phim

        </h2>

        <div className="row g-4">

          {topMovies.map((tp) => (

            <div className="col-lg-4" key={tp.id}>

              <div className="movie-card rounded h-100 shadow">

                <img
                  src={tp.anh_bia || "https://picsum.photos/300/420"}
                  className="card-img-top"
                  style={{
                    height: "420px",
                    objectFit: "cover",
                  }}
                  alt={tp.tieu_de}
                />

                <div className="card-body">

                  <h4>

                    {tp.tieu_de}

                  </h4>

                  <p className="text-muted">

                    {tp.nam_phat_hanh}

                  </p>

                  <div className="d-flex justify-content-between">

                    <span className="text-warning">

                      ⭐ {tp.diem_trung_binh ?? "—"}

                    </span>

                    <Link
                      to={`/tacpham/${tp.id}`}
                      className="text-danger"
                    >
                      Chi tiết →
                    </Link>

                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

      </div>
      {/* TẤT CẢ PHIM */}

      <div className="container pb-5">

        <h2 className="section-title text-white mb-4">

          🎬 Tất cả phim

        </h2>

        <div className="row g-4">

          {currentMovies.map((tp) => (

            <div
              className="col-lg-3 col-md-4 col-sm-6"
              key={tp.id}
            >

              <div className="movie-card rounded h-100 shadow">

                <img
                  src={tp.anh_bia || "https://picsum.photos/300/420"}
                  className="card-img-top"
                  style={{
                    height: "300px",
                    objectFit: "cover"
                  }}
                  alt={tp.tieu_de}
                />

                <div className="card-body">

                  <h5>{tp.tieu_de}</h5>

                  <p className="text-muted small">

                    {tp.nam_phat_hanh}

                  </p>

                  <div className="d-flex justify-content-between align-items-center">

                    <span className="text-warning">

                      ⭐ {tp.diem_trung_binh ?? "—"}

                    </span>

                    <Link
                      to={`/tacpham/${tp.id}`}
                      className="text-danger"
                    >
                      Chi tiết →
                    </Link>

                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

        {/* PHÂN TRANG */}

        {totalMoviePages > 1 && (

          <nav className="mt-5">

            <ul className="pagination justify-content-center">

              <li
                className={`page-item ${moviePage === 1 ? "disabled" : ""
                  }`}
              >

                <button
                  className="page-link"
                  onClick={() => setMoviePage(moviePage - 1)}
                >
                  «
                </button>

              </li>

              {Array.from({
                length: totalMoviePages
              }).map((_, index) => (

                <li
                  key={index}
                  className={`page-item ${moviePage === index + 1
                      ? "active"
                      : ""
                    }`}
                >

                  <button
                    className="page-link"
                    onClick={() =>
                      setMoviePage(index + 1)
                    }
                  >

                    {index + 1}

                  </button>

                </li>

              ))}

              <li
                className={`page-item ${moviePage === totalMoviePages
                    ? "disabled"
                    : ""
                  }`}
              >

                <button
                  className="page-link"
                  onClick={() =>
                    setMoviePage(moviePage + 1)
                  }
                >
                  »
                </button>

              </li>

            </ul>

          </nav>

        )}

      </div>
        {/* ===================== TOP 3 SÁCH ===================== */}

  <div className="container py-5">

    <h2 className="section-title text-white mb-4">

      📚 Top 3 Sách

    </h2>

    <div className="row g-4">

      {topBooks.map((tp) => (

        <div className="col-lg-4" key={tp.id}>

          <div className="movie-card rounded h-100 shadow">

            <img
              src={tp.anh_bia || "https://picsum.photos/300/420"}
              className="card-img-top"
              style={{
                height: "420px",
                objectFit: "cover",
              }}
              alt={tp.tieu_de}
            />

            <div className="card-body">

              <h4>{tp.tieu_de}</h4>

              <p className="text-muted">

                {tp.nam_phat_hanh}

              </p>

              <div className="d-flex justify-content-between">

                <span className="text-warning">

                  ⭐ {tp.diem_trung_binh ?? "—"}

                </span>

                <Link
                  to={`/tacpham/${tp.id}`}
                  className="text-danger"
                >
                  Chi tiết →
                </Link>

              </div>

            </div>

          </div>

        </div>

      ))}

    </div>

  </div>


  {/* ===================== TẤT CẢ SÁCH ===================== */}

  <div className="container pb-5">

    <h2 className="section-title text-white mb-4">

      📖 Tất cả sách

    </h2>

    <div className="row g-4">

      {currentBooks.map((tp) => (

        <div
          className="col-lg-3 col-md-4 col-sm-6"
          key={tp.id}
        >

          <div className="movie-card rounded h-100 shadow">

            <img
              src={tp.anh_bia || "https://picsum.photos/300/420"}
              className="card-img-top"
              style={{
                height: "300px",
                objectFit: "cover",
              }}
              alt={tp.tieu_de}
            />

            <div className="card-body">

              <h5>{tp.tieu_de}</h5>

              <p className="text-muted small">

                {tp.nam_phat_hanh}

              </p>

              <div className="d-flex justify-content-between">

                <span className="text-warning">

                  ⭐ {tp.diem_trung_binh ?? "—"}

                </span>

                <Link
                  to={`/tacpham/${tp.id}`}
                  className="text-danger"
                >
                  Chi tiết →
                </Link>

              </div>

            </div>

          </div>

        </div>

      ))}

    </div>

    {totalBookPages > 1 && (

      <nav className="mt-5">

        <ul className="pagination justify-content-center">

          <li
            className={`page-item ${
              bookPage === 1 ? "disabled" : ""
            }`}
          >

            <button
              className="page-link"
              onClick={() => setBookPage(bookPage - 1)}
            >
              «
            </button>

          </li>

          {Array.from({
            length: totalBookPages
          }).map((_, index) => (

            <li
              key={index}
              className={`page-item ${
                bookPage === index + 1
                  ? "active"
                  : ""
              }`}
            >

              <button
                className="page-link"
                onClick={() =>
                  setBookPage(index + 1)
                }
              >

                {index + 1}

              </button>

            </li>

          ))}

          <li
            className={`page-item ${
              bookPage === totalBookPages
                ? "disabled"
                : ""
            }`}
          >

            <button
              className="page-link"
              onClick={() =>
                setBookPage(bookPage + 1)
              }
            >
              »
            </button>

          </li>

        </ul>

      </nav>

    )}

  </div>
      </div>
  );
};

export default Home;