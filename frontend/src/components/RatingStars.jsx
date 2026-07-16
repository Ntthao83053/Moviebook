import { useState } from 'react';
import { FaStar } from 'react-icons/fa';

/**
 * Thang điểm 1-10, hiển thị dạng 5 sao (mỗi sao = 2 điểm) để gọn giao diện.
 * value: điểm hiện tại (1-10) - có thể null nếu người dùng chưa đánh giá.
 * onRate(diem10): callback khi người dùng bấm chọn điểm.
 */
const RatingStars = ({ value = 0, onRate, size = 32, readOnly = false }) => {
  const [hover, setHover] = useState(0);

  const starValue = Math.round((value || 0) / 2);
  const display = hover || starValue;

  return (
    <div className="d-flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <FaStar
          key={star}
          size={size}
          className={readOnly ? '' : 'cursor-pointer'}
          style={{ cursor: readOnly ? 'default' : 'pointer', transition: 'color .15s' }}
          color={star <= display ? '#f5c518' : '#555'}
          onMouseEnter={() => !readOnly && setHover(star)}
          onMouseLeave={() => !readOnly && setHover(0)}
          onClick={() => !readOnly && onRate && onRate(star * 2)}
        />
      ))}
    </div>
  );
};

export default RatingStars;
