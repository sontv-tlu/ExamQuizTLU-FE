import { useState, useEffect } from 'react';
import { Table, Button, Select, Space, message } from 'antd';
import { PlusOutlined, EyeOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/MainLayout';
import { classAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';

import { ACADEMIC_YEARS } from '../../utils/academicYears';

const ClassList = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ academicYear: '', semester: '' });
  const navigate = useNavigate();

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.academicYear) params.academicYear = filters.academicYear;
      if (filters.semester) params.semester = filters.semester;
      const res = await classAPI.getClasses(params);
      setClasses(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [filters]);

  const columns = [
    { title: 'STT', dataIndex: 'stt', width: 60 },
    { title: 'Tên lớp', dataIndex: 'name' },
    { title: 'Năm học', dataIndex: 'academicYear' },
    { title: 'Học kỳ', dataIndex: 'semester', render: (v) => `HK${v}` },
    { title: 'Số lượng SV', dataIndex: 'studentCount' },
    {
      title: 'Hành động',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(`/lecturer/classes/${record._id}`)}>
            Chi tiết
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => navigate(`/lecturer/classes/${record._id}/edit`)}>
            Cập nhật
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <MainLayout menuItems={lecturerMenuItems} title="Quản lý lớp">
      <div className="filter-bar">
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
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/lecturer/classes/create')}>
          Thêm lớp
        </Button>
      </div>
      <Table columns={columns} dataSource={classes} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />
    </MainLayout>
  );
};

export default ClassList;
