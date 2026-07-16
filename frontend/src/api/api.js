import axios from 'axios';

const api = axios.create({
  // baseURL: 'http://localhost:8000',   // Bỏ /api
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  console.log('📤 Gọi API:', config.url);
  return config;
});

api.interceptors.response.use(
  (response) => {
    // Backend (Core\Controller::success) luôn bọc payload trong { status, message, data }.
    // Gỡ lớp bọc ở đây 1 lần duy nhất để mọi nơi gọi api chỉ cần dùng res.data
    // như dữ liệu thật, không phải tự viết res.data.data ở từng trang.
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;