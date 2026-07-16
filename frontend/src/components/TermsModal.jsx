import { useState } from "react";

export default function TermsModal() {
  const [show, setShow] = useState(false);

  return (
    <>
      <div className="form-check mt-3">
        <input
          className="form-check-input"
          type="checkbox"
          id="agree"
          required
        />
        <label className="form-check-label" htmlFor="agree">
          Tôi đồng ý với{" "}
          <button
            type="button"
            className="btn btn-link p-0"
            onClick={() => setShow(true)}
          >
            Điều khoản & Điều kiện
          </button>
        </label>
      </div>

      {show && (
        <>
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <div className="modal-content">

                <div className="modal-header">
                  <h5 className="modal-title">
                    Điều khoản & Điều kiện sử dụng
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShow(false)}
                  ></button>
                </div>

                <div className="modal-body">

                  <h6>1. Chấp nhận điều khoản</h6>
                  <p>
                    Khi đăng ký tài khoản, bạn đồng ý tuân thủ các điều khoản
                    và điều kiện sử dụng của hệ thống quản lý và đánh giá
                    phim, sách.
                  </p>

                  <h6>2. Tài khoản người dùng</h6>
                  <ul>
                    <li>Cung cấp thông tin chính xác khi đăng ký.</li>
                    <li>Tự chịu trách nhiệm bảo mật tài khoản.</li>
                    <li>Không chia sẻ tài khoản cho người khác.</li>
                  </ul>

                  <h6>3. Bình luận và đánh giá</h6>
                  <ul>
                    <li>Không đăng nội dung vi phạm pháp luật.</li>
                    <li>Không xúc phạm cá nhân hoặc tổ chức.</li>
                    <li>Không spam hoặc quảng cáo.</li>
                    <li>Mỗi người chỉ được tạo một bình luận gốc cho mỗi tác phẩm.</li>
                  </ul>

                  <h6>4. Quyền của hệ thống</h6>
                  <ul>
                    <li>Được quyền xóa nội dung vi phạm.</li>
                    <li>Được khóa tài khoản nếu phát hiện hành vi gian lận.</li>
                  </ul>

                  <h6>5. Quyền riêng tư</h6>
                  <p>
                    Thông tin cá nhân chỉ được sử dụng cho mục đích quản lý
                    tài khoản và không chia sẻ cho bên thứ ba khi chưa có sự
                    đồng ý của người dùng.
                  </p>

                  <h6>6. Thay đổi điều khoản</h6>
                  <p>
                    Điều khoản có thể được cập nhật theo từng thời điểm.
                    Việc tiếp tục sử dụng hệ thống đồng nghĩa với việc bạn
                    chấp nhận các thay đổi mới nhất.
                  </p>

                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-danger"
                    onClick={() => setShow(false)}
                  >
                    Đã hiểu
                  </button>
                </div>

              </div>
            </div>
          </div>

          <div
            className="modal-backdrop fade show"
            onClick={() => setShow(false)}
          ></div>
        </>
      )}
    </>
  );
}