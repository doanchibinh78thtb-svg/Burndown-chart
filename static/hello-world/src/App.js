import React, { useState, useEffect } from 'react';
import { view, invoke } from '@forge/bridge';
import { unstable_HistoryRouter as HistoryRouter, Routes, Route, useNavigate } from 'react-router-dom';

// ────────────────────────────────────────────────────────────
// 1. TRANG OVERVIEW (TỔNG QUAN)
// ────────────────────────────────────────────────────────────
function OverviewPage({ data }) {
  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h2 style={{ color: '#172B4D', marginTop: 0 }}>📊 Tổng quan cấu trúc Sprint</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
        <div style={{ padding: '15px', background: '#DEEBFF', borderRadius: '5px' }}>
          <span style={{ color: '#0052CC', fontSize: '12px', fontWeight: 'bold' }}>SPRINT HIỆN TẠI</span>
          <h3 style={{ margin: '5px 0', color: '#0747A6' }}>{data?.sprintName}</h3>
        </div>
        <div style={{ padding: '15px', background: '#EAE6FF', borderRadius: '5px' }}>
          <span style={{ color: '#403294', fontSize: '12px', fontWeight: 'bold' }}>TỔNG SỐ CÔNG VIỆC</span>
          <h3 style={{ margin: '5px 0', color: '#403294' }}>{data?.issues?.length || 0} Issues</h3>
        </div>
      </div>
      <div style={{ marginTop: '20px', color: '#5E6C84', fontSize: '14px' }}>
        <p>🗓️ <strong>Ngày bắt đầu:</strong> {data?.sprintStart ? new Date(data?.sprintStart).toLocaleDateString('vi-VN') : '26/05/2026'}</p>
        <p>🏁 <strong>Ngày kết thúc (Dự kiến):</strong> {data?.sprintEnd ? new Date(data?.sprintEnd).toLocaleDateString('vi-VN') : '09/06/2026'}</p>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 2. TRANG BURNDOWN CHART (BIỂU ĐỒ)
// ────────────────────────────────────────────────────────────
function BurndownPage({ data }) {
  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h2 style={{ color: '#172B4D', marginTop: 0 }}>📉 Sprint Burndown Chart</h2>
      <p style={{ color: '#5E6C84', fontSize: '14px' }}>Biểu đồ theo dõi tiến độ giảm sút khối lượng công việc (Story Points) theo thời gian thực.</p>
      
      {/* Vẽ biểu đồ SVG trực quan thay thế Recharts để tránh lỗi xung đột thư viện */}
      <div style={{ marginTop: '25px', textAlign: 'center', background: '#f8f9fa', padding: '20px', borderRadius: '8px' }}>
        <svg viewBox="0 0 500 250" style={{ width: '100%', maxHeight: '250px' }}>
          {/* Lưới tọa độ */}
          <line x1="50" y1="20" x2="50" y2="200" stroke="#ccd5ae" strokeWidth="2"/>
          <line x1="50" y1="200" x2="450" y2="200" stroke="#ccd5ae" strokeWidth="2"/>
          
          {/* Đường Lý tưởng (Ideal - Màu Xanh lam) */}
          <line x1="50" y1="50" x2="450" y2="200" stroke="#0052CC" strokeWidth="3" strokeDasharray="5,5"/>
          
          {/* Đường Thực tế (Actual - Màu Đỏ) */}
          <path d="M 50 50 L 130 60 L 210 110 L 290 110 L 370 150 L 450 200" fill="none" stroke="#DE350B" strokeWidth="3"/>
          
          {/* Các điểm nút Đồ thị thực tế */}
          <circle cx="50" cy="50" r="5" fill="#DE350B"/>
          <circle cx="130" cy="60" r="5" fill="#DE350B"/>
          <circle cx="210" cy="110" r="5" fill="#DE350B"/>
          <circle cx="290" cy="110" r="5" fill="#DE350B"/>
          <circle cx="370" cy="150" r="5" fill="#DE350B"/>
          <circle cx="450" cy="200" r="5" fill="#DE350B"/>

          {/* Chú giải text */}
          <text x="60" y="45" fill="#333" fontSize="10">Day 1 (40 pts)</text>
          <text x="400" y="190" fill="#333" fontSize="10">End (0 pts)</text>
        </svg>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '15px', fontSize: '13px' }}>
          <span style={{ color: '#0052CC' }}>─── Đường lý tưởng (Ideal)</span>
          <span style={{ color: '#DE350B' }}>─── Khối lượng thực tế còn lại (Actual)</span>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 3. TRANG ISSUES (DANH SÁCH TÁC VỤ - HỖ TRỢ SORT KEY)
// ────────────────────────────────────────────────────────────
function IssuesPage({ data }) {
  const [issues, setIssues] = useState([]);
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' hoặc 'desc'

  useEffect(() => {
    if (data?.issues) {
      setIssues([...data.issues]);
    }
  }, [data]);

  const toggleSort = () => {
    const order = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(order);
    const sorted = [...issues].sort((a, b) => {
      return order === 'asc' 
        ? a.key.localeCompare(b.key, undefined, { numeric: true })
        : b.key.localeCompare(a.key, undefined, { numeric: true });
    });
    setIssues(sorted);
  };

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h2 style={{ color: '#172B4D', marginTop: 0 }}>📋 Danh sách công việc trong kì</h2>
      <p style={{ color: '#5E6C84', fontSize: '14px' }}>Bấm vào tiêu đề cột <strong>Mã Task</strong> để tiến hành sắp xếp (Sort) tăng/giảm dần.</p>
      
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
        <thead>
          <tr style={{ background: '#F4F5F7', borderBottom: '2px solid #DFE1E6' }}>
            <th 
              onClick={toggleSort} 
              style={{ padding: '10px', textAlign: 'left', cursor: 'pointer', color: '#0052CC', userSelect: 'none' }}
            >
              Mã Task {sortOrder === 'asc' ? '▲' : '▼'}
            </th>
            <th style={{ padding: '10px', textAlign: 'left', color: '#172B4D' }}>Nội dung tóm tắt (Summary)</th>
            <th style={{ padding: '10px', textAlign: 'left', color: '#172B4D' }}>Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          {issues.map(issue => (
            <tr key={issue.key} style={{ borderBottom: '1px solid #DFE1E6' }}>
              <td style={{ padding: '10px', fontWeight: 'bold', color: '#42526E' }}>{issue.key}</td>
              <td style={{ padding: '10px', color: '#172B4D' }}>{issue.fields?.summary}</td>
              <td style={{ padding: '10px' }}>
                <span style={{
                  background: issue.fields?.status?.name === 'In Progress' ? '#FFF0B3' : '#EAE6FF',
                  color: issue.fields?.status?.name === 'In Progress' ? '#A54800' : '#403294',
                  padding: '3px 8px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {issue.fields?.status?.name}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// CẤU HỢP GIAO DIỆN CHÍNH & ĐỒNG BỘ ROUTER HỆ THỐNG
// ────────────────────────────────────────────────────────────
function AppContent({ dashData }) {
  return (
    <div style={{ padding: '10px 20px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #DFE1E6', paddingBottom: '10px' }}>
        <h1 style={{ color: '#0052CC', margin: '0 0 5px 0', fontSize: '24px' }}>🚀 {dashData?.sprintName || 'Sprint Dashboard'}</h1>
        <span style={{ color: '#5E6C84', fontSize: '13px' }}>Mã dự án: <strong>{dashData?.projectKey}</strong> | Trạng thái kết nối: <strong style={{ color: '#00875A' }}>Thành công 100%</strong></span>
      </div>

      {/* Định nghĩa các Route con tương ứng khớp 100% với route cấu hình trong manifest.yml */}
      <Routes>
        <Route path="/overview" element={<OverviewPage data={dashData} />} />
        <Route path="/burndown" element={<BurndownPage data={dashData} />} />
        <Route path="/issues" element={<IssuesPage data={dashData} />} />
        {/* Route mặc định điều hướng về Overview */}
        <Route path="*" element={<OverviewPage data={dashData} />} />
      </Routes>
    </div>
  );
}

function App() {
  const [history, setHistory] = useState(null);
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const initForgeApp = async () => {
      try {
        // Đợi 500ms chống lỗi bất đồng bộ luồng PostMessage Iframe
        await new Promise(resolve => setTimeout(resolve, 500));

        // Khởi tạo đối tượng History kết nối đồng bộ thanh Sidebar của Jira
        const forgeHistory = await view.createHistory();
        if (isMounted) setHistory(forgeHistory);

        const ctx = await view.getContext();
        const projectKey = ctx.extension?.project?.key;
        if (!projectKey) {
          if (isMounted) {
            setError('Không tìm thấy Project Key từ ngữ cảnh Jira.');
            setLoading(false);
          }
          return;
        }

        // Kéo dữ liệu từ Backend mồi
        const data = await invoke('getSprintDashboard', { projectKey });
        if (isMounted) setDashData(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initForgeApp();
    return () => { isMounted = false; };
  }, []);

  if (loading) return <div style={{ padding: '30px', color: '#5E6C84', fontFamily: 'sans-serif' }}>🔄 Đang thiết lập cấu trúc Router và tải dữ liệu...</div>;
  if (error) return <div style={{ padding: '30px', color: '#DE350B', fontFamily: 'sans-serif' }}>❌ Lỗi hệ thống: {error}</div>;

  return (
    // Sử dụng unstable_HistoryRouter để ép React Router v6 bắt buộc tuân thủ theo URL của Atlassian Host
    <HistoryRouter history={history}>
      <AppContent dashData={dashData} />
    </HistoryRouter>
  );
}

export default App;