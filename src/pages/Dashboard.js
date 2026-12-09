import React, { useEffect, useState } from 'react';
import {
  Pill,
  Users,
  Boxes,
  AlertTriangle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import medicineService from '../services/medicine.service';
import employeeService from '../services/employees.service';
import batchService from '../services/batches.service';

function Dashboard() {
  const [statistics, setStatistics] = useState([
    {
      title: "Tổng số thuốc",
      value: 0,
      description: "Thuốc trong hệ thống",
      icon: Pill,
      color: "blue",
    },
    {
      title: "Tổng số nhân viên",
      value: 0,
      // description: "Nhân viên đang quản lý",
      icon: Users,
      color: "green",
    },
    {
      title: "Tổng số lô thuốc",
      value: 0,
      description: "Lô thuốc trong kho",
      icon: Boxes,
      color: "orange",
    },
  ])

  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState(null);
  const [expiryCount, setExpiryCount] = useState(0);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true);

        const [medicineCount, employeeCount, batchCount, expiryCountValue] =
          await Promise.all([
            medicineService.countAll(),
            employeeService.countAll(),
            batchService.countAll(),
            batchService.expiryCount(),
          ]);

        setStatistics((previous) =>
          previous.map((item) => {
            switch (item.title) {
              case "Tổng số thuốc":
                return { ...item, value: medicineCount };

              case "Tổng số nhân viên":
                return { ...item, value: employeeCount };

              case "Tổng số lô thuốc":
                return { ...item, value: batchCount };

              default:
                return item;
            }
          })
        );

        setExpiryCount(expiryCountValue);

      } catch (err) {
        console.error("Failed to fetch dashboard statistics:", err);
        // setError("Không thể tải dữ liệu thống kê.");
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) return <p>Đang tải dữ liệu...</p>;
  // if (error) return <p>{error}</p>;

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <div>
          <h2>Tổng quan kho dược phẩm</h2>
          <p>
            Theo dõi tình hình hoạt động và quản lý kho thuốc.
          </p>
        </div>

        <span className="today-label">
          Hôm nay: {new Date().toLocaleDateString('vi-VN')}
        </span>
      </div>

      <div className="statistics-grid">
        {statistics.map((item, index) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={index}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={27} />
              </div>

              <div className="stat-content">
                <p>{item.title}</p>
                <h2>{item.value}</h2>
                <span>{item.description}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        {/* <div className="dashboard-panel">
          <h3>Tình hình nhập - xuất kho</h3>

          <div className="transaction-item">
            <div className="transaction-icon import">
              <TrendingUp size={22} />
            </div>

            <div>
              <strong>Phiếu nhập kho</strong>
              <p>Hoạt động nhập thuốc</p>
            </div>

            <strong className="transaction-number">35 phiếu</strong>
          </div>

          <div className="transaction-item">
            <div className="transaction-icon export">
              <TrendingDown size={22} />
            </div>

            <div>
              <strong>Phiếu xuất kho</strong>
              <p>Hoạt động xuất thuốc</p>
            </div>

            <strong className="transaction-number">28 phiếu</strong>
          </div>
        </div> */}

        <div className="dashboard-panel">
          <h3>Cảnh báo kho</h3>

          <div className="warning-item">
            <AlertTriangle size={21} />
            <div>
              <strong>Thuốc sắp hết hạn</strong>
              <p>
                Có <strong className="expiry-count">{expiryCount}</strong> lô
                thuốc cần kiểm tra hạn sử dụng.
              </p>
            </div>
          </div>

          <div className="warning-item">
            <AlertTriangle size={21} />
            <div>
              <strong>Tồn kho thấp</strong>
              <p>Cần kiểm tra các mặt hàng có số lượng thấp.</p>
            </div>
          </div>
        </div>
      </div>

      {/* <div className="dashboard-panel">
        <h3>Thông tin hệ thống</h3>
        <p>
          Đây là giao diện thử nghiệm sử dụng dữ liệu mẫu.
          Các chức năng quản lý sẽ được xây dựng ở những phần tiếp theo.
        </p>
      </div> */}
    </div>
  );
}

export default Dashboard;