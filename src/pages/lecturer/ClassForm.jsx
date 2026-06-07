import { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Table, Upload, message, Space, Card } from 'antd';
import { PlusOutlined, UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import MainLayout from '../../components/MainLayout';
import { classAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';

import { ACADEMIC_YEARS } from '../../utils/academicYears';

const ClassForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      classAPI.getClassById(id).then((res) => {
        const { class: cls, students: sts } = res.data.data;
        form.setFieldsValue({
          name: cls.name,
          academicYear: cls.academicYear,
          semester: cls.semester,
        });
        setStudents(sts.map((s) => ({ studentCode: s.studentCode, fullname: s.fullname, key: s._id })));
      });
    }
  }, [id, isEdit, form]);

  const handleAddStudent = () => {
    setStudents([...students, { studentCode: '', fullname: '', key: Date.now() }]);
  };

  const handleRemoveStudent = (key) => {
    setStudents(students.filter((s) => s.key !== key));
  };

  const handleStudentChange = (key, field, value) => {
    setStudents(students.map((s) => (s.key === key ? { ...s, [field]: value } : s)));
  };

  const handleImport = async (file) => {
    const res = await classAPI.importStudents(file);
    const { students: imported, errors } = res.data.data;
    const newStudents = imported.map((s, i) => ({
      studentCode: s.studentCode,
      fullname: s.fullname,
      key: `import-${Date.now()}-${i}`,
    }));
    setStudents([...students, ...newStudents]);
    if (errors.length > 0) {
      message.warning(`Có ${errors.length} dòng lỗi khi đọc file`);
    } else {
      message.success(`Đã import ${newStudents.length} sinh viên`);
    }
    return false;
  };

  const handleSubmit = async (values) => {
    const validStudents = students.filter((s) => s.studentCode && s.fullname);
    if (validStudents.length === 0) {
      message.warning('Vui lòng thêm ít nhất một sinh viên');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...values,
        students: validStudents.map(({ studentCode, fullname }) => ({ studentCode, fullname })),
      };

      if (isEdit) {
        await classAPI.updateClass(id, payload);
        message.success('Cập nhật lớp thành công');
      } else {
        await classAPI.createClass(payload);
        message.success('Tạo lớp thành công');
      }
      navigate('/lecturer/classes');
    } finally {
      setLoading(false);
    }
  };

  const studentColumns = [
    { title: 'STT', render: (_, __, i) => i + 1, width: 60 },
    {
      title: 'Mã sinh viên',
      render: (_, record) => (
        <Input value={record.studentCode} onChange={(e) => handleStudentChange(record.key, 'studentCode', e.target.value)} placeholder="20201234" />
      ),
    },
    {
      title: 'Họ và tên',
      render: (_, record) => (
        <Input value={record.fullname} onChange={(e) => handleStudentChange(record.key, 'fullname', e.target.value)} placeholder="Nguyễn Văn A" />
      ),
    },
    {
      title: '',
      width: 60,
      render: (_, record) => (
        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleRemoveStudent(record.key)} />
      ),
    },
  ];

  return (
    <MainLayout menuItems={lecturerMenuItems} title={isEdit ? 'Cập nhật lớp' : 'Thêm lớp mới'}>
      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Space wrap style={{ width: '100%' }}>
            <Form.Item name="academicYear" label="Năm học" rules={[{ required: true }]} style={{ width: 200 }}>
              <Select placeholder="Chọn năm học">
                {ACADEMIC_YEARS.map((y) => <Select.Option key={y} value={y}>{y}</Select.Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="semester" label="Học kỳ" rules={[{ required: true }]} style={{ width: 150 }}>
              <Select placeholder="Chọn học kỳ">
                <Select.Option value={1}>HK1</Select.Option>
                <Select.Option value={2}>HK2</Select.Option>
                <Select.Option value={3}>HK3</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="name" label="Tên lớp" rules={[{ required: true }]} style={{ width: 250 }}>
              <Input placeholder="CNTT1" />
            </Form.Item>
          </Space>

          <div style={{ marginBottom: 16 }}>
            <Space>
              <Button icon={<PlusOutlined />} onClick={handleAddStudent}>Thêm sinh viên</Button>
              <Upload beforeUpload={handleImport} accept=".xlsx,.xls" showUploadList={false}>
                <Button icon={<UploadOutlined />}>Import Excel</Button>
              </Upload>
            </Space>
            <p style={{ color: '#888', fontSize: 13, marginTop: 8 }}>
              File Excel: Số thứ tự, Họ và tên, Mã sinh viên. Sinh viên chưa có tài khoản sẽ được tạo tự động.
            </p>
          </div>

          <Table columns={studentColumns} dataSource={students} pagination={false} size="small" style={{ marginBottom: 24 }} />

          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? 'Cập nhật' : 'Thêm mới'}
            </Button>
            <Button onClick={() => navigate('/lecturer/classes')}>Hủy</Button>
          </Space>
        </Form>
      </Card>
    </MainLayout>
  );
};

export default ClassForm;
