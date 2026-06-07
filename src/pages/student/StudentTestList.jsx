import { useState, useEffect } from 'react';
import { Table, Button, Tag, Modal, Input, Select, message, Space } from 'antd';
import { PlayCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/MainLayout';
import { testAPI, attemptAPI } from '../../api';
import { FileTextOutlined } from '@ant-design/icons';
import { ACADEMIC_YEARS, formatDate, formatDateTime } from '../../utils/academicYears';

const menuItems = [
  { key: '/student', icon: <FileTextOutlined />, label: 'Danh sách bài test' },
];

const StudentTestList = () => {
  const [tests, setTests] = useState([]);
  const [allTests, setAllTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [passwordModal, setPasswordModal] = useState({ open: false, testId: null });
  const [password, setPassword] = useState('');
  const [filters, setFilters] = useState({ academicYear: '', semester: '', classId: '' });
  const navigate = useNavigate();

  const fetchTests = async () => {
    setLoading(true);
    try {
      const res = await testAPI.getMyTests();
      setAllTests(res.data.data);
      applyFilters(res.data.data, filters);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (data, currentFilters) => {
    let filtered = [...data];
    if (currentFilters.academicYear) {
      filtered = filtered.filter((t) => t.academicYear === currentFilters.academicYear);
    }
    if (currentFilters.semester) {
      filtered = filtered.filter((t) => t.semester === parseInt(currentFilters.semester, 10));
    }
    if (currentFilters.classId) {
      filtered = filtered.filter((t) => t.classId === currentFilters.classId);
    }
    setTests(filtered);
  };

  useEffect(() => {
    fetchTests();
  }, []);

  useEffect(() => {
    applyFilters(allTests, filters);
  }, [filters, allTests]);

  const classOptions = [...new Map(
    allTests.filter((t) => t.classId).map((t) => [t.classId, { id: t.classId, name: t.className }])
  ).values()];

  const handleStart = (record) => {
    if (record.attemptStatus === 'in_progress' && record.attemptId) {
      navigate(`/student/test/${record.attemptId}`);
      return;
    }
    setPasswordModal({ open: true, testId: record._id });
    setPassword('');
  };

  const handleConfirmStart = async () => {
    if (!password) {
      message.warning('Vui lòng nhập mật khẩu bài test');
      return;
    }
    try {
      const result = await attemptAPI.startTest(passwordModal.testId, password);
      const attemptId = result.data.data.attempt._id;
      setPasswordModal({ open: false, testId: null });
      navigate(`/student/test/${attemptId}`);
    } catch {
      // handled by interceptor
    }
  };

  const getStatusTag = (record) => {
    if (record.attemptStatus === 'submitted') return <Tag color="green">Đã nộp - Điểm: {record.score}</Tag>;
    if (record.attemptStatus === 'expired') return <Tag color="red">Hết giờ - Điểm: {record.score}</Tag>;
    if (record.attemptStatus === 'in_progress') return <Tag color="blue">Đang làm</Tag>;
    if (!record.canStart) return <Tag color="default">Chưa mở / Đã hết hạn</Tag>;
    return <Tag color="cyan">Sẵn sàng</Tag>;
  };

  const columns = [
    { title: 'STT', render: (_, __, i) => i + 1, width: 60 },
    { title: 'Tên bài test', dataIndex: 'name' },
    { title: 'Lớp', dataIndex: 'className' },
    { title: 'Năm học', dataIndex: 'academicYear' },
    { title: 'Học kỳ', dataIndex: 'semester', render: (v) => `HK${v}` },
    { title: 'Ngày làm bài', dataIndex: 'testDate', render: (v) => formatDate(v) },
    { title: 'Thời gian bắt đầu', dataIndex: 'startTime', render: (v) => formatDateTime(v) },
    { title: 'Thời gian kết thúc', dataIndex: 'endTime', render: (v) => formatDateTime(v) },
    { title: 'Thời gian làm', dataIndex: 'duration', render: (v) => `${Math.floor(v / 60)} phút` },
    { title: 'Trạng thái', render: (_, r) => getStatusTag(r) },
    {
      title: 'Hành động',
      render: (_, record) => (
        <>
          {record.canStart && record.attemptStatus !== 'submitted' && record.attemptStatus !== 'expired' && (
            <Button type="primary" size="small" icon={<PlayCircleOutlined />} onClick={() => handleStart(record)}>
              {record.attemptStatus === 'in_progress' ? 'Tiếp tục' : 'Bắt đầu'}
            </Button>
          )}
          {(record.attemptStatus === 'submitted' || record.attemptStatus === 'expired') && (
            <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(`/student/result/${record._id}`)}>
              Xem điểm
            </Button>
          )}
        </>
      ),
    },
  ];

  return (
    <MainLayout menuItems={menuItems} title="Danh sách bài test">
      <Space style={{ marginBottom: 16 }} wrap>
        <Select
          placeholder="Năm học"
          allowClear
          style={{ width: 150 }}
          value={filters.academicYear || undefined}
          onChange={(v) => setFilters({ ...filters, academicYear: v || '' })}
        >
          {ACADEMIC_YEARS.map((y) => <Select.Option key={y} value={y}>{y}</Select.Option>)}
        </Select>
        <Select
          placeholder="Học kỳ"
          allowClear
          style={{ width: 120 }}
          value={filters.semester || undefined}
          onChange={(v) => setFilters({ ...filters, semester: v || '' })}
        >
          <Select.Option value={1}>HK1</Select.Option>
          <Select.Option value={2}>HK2</Select.Option>
          <Select.Option value={3}>HK3</Select.Option>
        </Select>
        <Select
          placeholder="Lớp"
          allowClear
          style={{ width: 180 }}
          value={filters.classId || undefined}
          onChange={(v) => setFilters({ ...filters, classId: v || '' })}
        >
          {classOptions.map((c) => <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>)}
        </Select>
      </Space>
      <Table columns={columns} dataSource={tests} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: 1200 }} />

      <Modal
        title="Nhập mật khẩu bài test"
        open={passwordModal.open}
        onCancel={() => setPasswordModal({ open: false, testId: null })}
        onOk={handleConfirmStart}
        okText="Bắt đầu"
      >
        <Input.Password
          placeholder="Mật khẩu bài test"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onPressEnter={handleConfirmStart}
        />
      </Modal>
    </MainLayout>
  );
};

export default StudentTestList;
