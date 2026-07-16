export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric' 
  });
};

export const formatRating = (rating) => {
  return rating ? rating.toFixed(1) : 'N/A';
};

// Base URL của backend, dùng để dựng link ảnh tĩnh (avatar, ảnh bìa...)
const API_BASE_URL = 'http://localhost:8000';

// Trả về URL đầy đủ của avatar, hoặc null nếu user chưa có avatar tuỳ chỉnh
// (trường hợp đó UI nên hiển thị icon mặc định thay vì thẻ <img>).
export const getAvatarUrl = (avatar) => {
  if (!avatar || avatar === 'default-avatar.png') return null;
  if (/^https?:\/\//i.test(avatar)) return avatar;
  return `${API_BASE_URL}/${avatar.replace(/^\/+/, '')}`;
};

export const getGenreColor = (genre) => {
  const colors = {
    'Action': 'danger',
    'Drama': 'primary',
    'Sci-Fi': 'info',
    'Comedy': 'warning',
    'Horror': 'dark',
  };
  return colors[genre] || 'secondary';
};