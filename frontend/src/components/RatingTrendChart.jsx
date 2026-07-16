import { Line } from 'react-chartjs-2';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);
/**
 * data: [{ thang: '2026-05', diem_trung_binh, so_luot }]
 */
const RatingTrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <p className="text-muted">Chưa có đủ dữ liệu để hiển thị xu hướng.</p>;
  }

  const chartData = {
    labels: data.map((d) => d.thang),
    datasets: [
      {
        label: 'Điểm trung bình theo tháng',
        data: data.map((d) => d.diem_trung_binh),
        borderColor: '#dc3545',
        backgroundColor: 'rgba(220,53,69,0.2)',
        tension: 0.3,
        fill: true
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: { legend: { labels: { color: '#ccc' } } },
    scales: {
      y: { beginAtZero: true, max: 10, ticks: { color: '#ccc' }, grid: { color: '#333' } },
      x: { ticks: { color: '#ccc' }, grid: { color: '#333' } }
    }
  };

  return <Line data={chartData} options={options} />;
};

export default RatingTrendChart;
