import React, { useEffect, useState } from 'react';
import {
  Pill,
  Users,
  Boxes,
  AlertTriangle,
} from 'lucide-react';
import medicineService from '../services/medicine.service';
import employeeService from '../services/employees.service';
import batchService from '../services/batches.service';
import {
  formatBatchExpiryDate,
  getBatchExpiryLabel,
  getBatchExpiryStatus,
  sortBatchesByExpiry,
} from '../batchUtils';
import { formatDate } from '../dateUtils';

const LOW_STOCK_THRESHOLD = 20;

function getLowStockMedicines(medicines, batches) {
  const stockByMedicine = new Map(medicines.map((medicine) => [String(medicine.id), 0]));

  batches.forEach((batch) => {
    if (getBatchExpiryStatus(batch.expiry_date) === 'expired') return;

    const medicineId = String(batch.medicine_id);
    if (stockByMedicine.has(medicineId)) {
      stockByMedicine.set(
        medicineId,
        stockByMedicine.get(medicineId) + (Number(batch.quantity) || 0),
      );
    }
  });

  return medicines
    .map((medicine) => ({
      ...medicine,
      stock: stockByMedicine.get(String(medicine.id)),
    }))
    .filter((medicine) => medicine.stock <= LOW_STOCK_THRESHOLD)
    .sort((first, second) => first.stock - second.stock);
}

function getDashboardExpiryBatches(medicines, batches) {
  const medicinesById = new Map(
    medicines.map((medicine) => [String(medicine.id), medicine]),
  );

  return sortBatchesByExpiry(
    batches.filter((batch) => getBatchExpiryStatus(batch.expiry_date)),
  )
    .map((batch) => ({
      ...batch,
      med_name: medicinesById.get(String(batch.medicine_id))?.name,
    }));
}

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
  const [alertError, setAlertError] = useState('');
  const [lowStockMedicines, setLowStockMedicines] = useState([]);
  const [expiringBatches, setExpiringBatches] = useState([]);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true);

        const [
          medicineCount,
          employeeCount,
          batchCount,
          medicines,
          batches,
        ] =
          await Promise.all([
            medicineService.countAll(),
            employeeService.countAll(),
            batchService.countAll(),
            medicineService.getAll(),
            batchService.getAll(),
          ]);
        if (!Array.isArray(medicines) || !Array.isArray(batches)) {
          throw new Error('Dữ liệu cảnh báo kho không đúng định dạng.');
        }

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

        setLowStockMedicines(getLowStockMedicines(medicines, batches));
        setExpiringBatches(getDashboardExpiryBatches(medicines, batches));
        setAlertError('');

      } catch (err) {
        console.error("Failed to fetch dashboard statistics:", err);
        setAlertError('Không thể tải cảnh báo kho. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) return <p>Đang tải dữ liệu...</p>;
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
          Hôm nay: {formatDate(new Date())}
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
              <strong>Thuốc hết hạn / sắp hết hạn</strong>
              {alertError ? (
                <p>{alertError}</p>
              ) : expiringBatches.length === 0 ? (
                <p>Không có lô thuốc hết hạn hoặc sắp hết hạn.</p>
              ) : (
                <>
                  <p>
                    Có <strong className="expiry-count">{expiringBatches.length}</strong> lô
                    thuốc cần kiểm tra:
                  </p>
                  <ul className="dashboard-alert-list">
                    {expiringBatches.map((batch) => (
                      <li key={batch.id}>
                        <strong>{batch.med_name || `Thuốc #${batch.medicine_id}`}</strong>
                        {' - '}lô {batch.batch_number ?? batch.id}
                        {' - '}HSD {formatBatchExpiryDate(batch.expiry_date)}
                        {' - '}{getBatchExpiryLabel(batch.expiry_date)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          <div className="warning-item">
            <AlertTriangle size={21} />
            <div>
              <strong>Tồn kho thấp</strong>
              {alertError ? (
                <p>{alertError}</p>
              ) : lowStockMedicines.length === 0 ? (
                <p>Không có thuốc nào có tồn kho thấp.</p>
              ) : (
                <>
                  <p>
                    Có <strong className="expiry-count">{lowStockMedicines.length}</strong>
                    {' '}thuốc còn {LOW_STOCK_THRESHOLD} đơn vị
                    hoặc ít hơn:
                  </p>
                  <ul className="dashboard-alert-list">
                    {lowStockMedicines.map((medicine) => (
                      <li key={medicine.id}>
                        <strong>{medicine.name}</strong>
                        {`: ${medicine.stock}${medicine.unit ? ` ${medicine.unit}` : ' đơn vị'}`}
                      </li>
                    ))}
                  </ul>
                </>
              )}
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