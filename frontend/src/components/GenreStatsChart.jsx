import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

/**
 * data: [{ the_loai_id, ten_the_loai, diem_trung_binh, so_luot_danh_gia }]
 * (kết quả từ GET /theloai/thongke - đã tính AVG/COUNT + GROUP BY ở SQL)
 */
const GenreStatsChart = ({ data }) => {
  const filtered = (data || []).filter((d) => d.diem_trung_binh !== null);

  const chartData = {
    labels: filtered.map((d) => d.ten_the_loai),
    datasets: [
      {
        label: 'Điểm trung bình',
        data: filtered.map((d) => d.diem_trung_binh),
        backgroundColor: '#dc3545'
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          afterLabel: (ctx) => `Số lượt đánh giá: ${filtered[ctx.dataIndex].so_luot_danh_gia}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 10,
        ticks: { color: '#ccc' },
        grid: { color: '#333' }
      },
      x: {
        ticks: { color: '#ccc' },
        grid: { color: '#333' }
      }
    }
  };

  if (filtered.length === 0) {
    return <p className="text-muted">Chưa có đủ dữ liệu đánh giá để thống kê.</p>;
  }

  return <Bar data={chartData} options={options} />;
};

export default GenreStatsChart;
