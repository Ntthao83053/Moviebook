import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary bắt được lỗi:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5 text-center text-white">
          <h2 className="text-danger">Đã xảy ra lỗi</h2>
          <p className="text-muted">Vui lòng tải lại trang. Nếu lỗi vẫn tiếp diễn, kiểm tra Console (F12).</p>
          <button className="btn btn-danger mt-3" onClick={() => window.location.reload()}>
            Tải lại trang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
