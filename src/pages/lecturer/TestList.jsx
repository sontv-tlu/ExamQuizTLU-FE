import { useState, useEffect } from 'react';
import { Table, Button, Select, Space } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/MainLayout';
import { testAPI, classAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';

import { ACADEMIC_YEARS } from '../../utils/academicYears';

const TestList = () => {
  const [tests, setTests] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ academicYear: '', semester: '', classId: '' });
  const navigate = useNavigate();

  const fetchTests = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.academicYear) params.academicYear = filters.academicYear;
      if (filters.semester) params.semester = filters.semester;
      if (filters.classId) params.classId = filters.classId;
      const res = await testAPI.getTests(params);
      setTests(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    classAPI.getClasses().then((res) => setClasses(res.data.data));
  }, []);

  useEffect(() => {
    fetchTests();
  }, [filters]);

  const columns = [
    { title: 'STT', dataIndex: 'stt', width: 60 },
    { title: 'Tên bài test', dataIndex: 'name' },
    { title: 'Lớp', dataIndex: 'className' },
    { title: 'Năm học', dataIndex: 'academicYear' },
    { title: 'Học kỳ', dataIndex: 'semester', render: (v) => `HK${v}` },
    { title: 'Số câu', dataIndex: 'questionCount' },
    {
      title: 'Hành động',
      render: (_, record) => (
        <Button size="small" icon={<EditOutlined />} onClick={() => navigate(`/lecturer/tests/${record._id}/edit`)}>
          Cập nhật
        </Button>
      ),
    },
  ];

  return (
    <MainLayout menuItems={lecturerMenuItems} title="Quản lý bài test">
      <div className="filter-bar">
        <Select placeholder="Năm học" allowClear style={{ width: 150 }} value={filters.academicYear || undefined} onChange={(v) => setFilters({ ...filters, academicYear: v || '' })}>
          {ACADEMIC_YEARS.map((y) => <Select.Option key={y} value={y}>{y}</Select.Option>)}
        </Select>
        <Select placeholder="Học kỳ" allowClear style={{ width: 120 }} value={filters.semester || undefined} onChange={(v) => setFilters({ ...filters, semester: v || '' })}>
          <Select.Option value={1}>HK1</Select.Option>
          <Select.Option value={2}>HK2</Select.Option>
          <Select.Option value={3}>HK3</Select.Option>
        </Select>
        <Select placeholder="Lớp" allowClear style={{ width: 180 }} value={filters.classId || undefined} onChange={(v) => setFilters({ ...filters, classId: v || '' })}>
          {classes.map((c) => <Select.Option key={c._id} value={c._id}>{c.name}</Select.Option>)}
        </Select>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/lecturer/tests/create')}>
          Tạo bài test
        </Button>
      </div>
      <Table columns={columns} dataSource={tests} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
    </MainLayout>
  );
};

export default TestList;
