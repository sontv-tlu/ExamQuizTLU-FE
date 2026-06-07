import { useState, useEffect } from 'react';
import { Descriptions, Table, Button, Spin } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import MainLayout from '../../components/MainLayout';
import { classAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';

const ClassDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    classAPI.getClassById(id).then((res) => {
      setData(res.data.data);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  const { class: cls, students } = data;

  const columns = [
    { title: 'STT', dataIndex: 'stt', width: 60 },
    { title: 'Họ và tên', dataIndex: 'fullname' },
    { title: 'Mã sinh viên', dataIndex: 'studentCode' },
  ];

  return (
    <MainLayout menuItems={lecturerMenuItems} title="Chi tiết lớp">
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/lecturer/classes')} style={{ marginBottom: 16 }}>
        Quay lại
      </Button>
      <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
        <Descriptions.Item label="Tên lớp">{cls.name}</Descriptions.Item>
        <Descriptions.Item label="Năm học">{cls.academicYear}</Descriptions.Item>
        <Descriptions.Item label="Học kỳ">HK{cls.semester}</Descriptions.Item>
        <Descriptions.Item label="Số lượng sinh viên">{cls.studentCount}</Descriptions.Item>
      </Descriptions>
      <Table columns={columns} dataSource={students} rowKey="_id" pagination={{ pageSize: 20 }} />
    </MainLayout>
  );
};

export default ClassDetail;
