import { useState, useEffect } from 'react';
import { Table, Button, Switch, Modal, Form, Input, message, Space } from 'antd';
import { PlusOutlined, ReloadOutlined, EditOutlined } from '@ant-design/icons';
import MainLayout from '../../components/MainLayout';
import { adminAPI } from '../../api';
import { TeamOutlined } from '@ant-design/icons';

const menuItems = [
  { key: '/admin', icon: <TeamOutlined />, label: 'Quản lý giảng viên' },
];

const LecturerList = () => {
  const [lecturers, setLecturers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingLecturer, setEditingLecturer] = useState(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  const fetchLecturers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getLecturers();
      setLecturers(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLecturers();
  }, []);

  const handleToggle = async (id) => {
    await adminAPI.toggleLecturerActive(id);
    message.success('Cập nhật trạng thái thành công');
    fetchLecturers();
  };

  const handleResetPassword = async (id, fullname) => {
    Modal.confirm({
      title: 'Reset mật khẩu',
      content: `Bạn có chắc muốn reset mật khẩu cho ${fullname}? Mật khẩu mới sẽ được gửi qua email.`,
      onOk: async () => {
        await adminAPI.resetLecturerPassword(id);
        message.success('Reset mật khẩu thành công. Mật khẩu mới đã được gửi qua email.');
      },
    });
  };

  const handleCreate = async (values) => {
    await adminAPI.createLecturer(values);
    message.success('Tạo tài khoản giảng viên thành công. Mật khẩu đã được gửi qua email.');
    setModalOpen(false);
    form.resetFields();
    fetchLecturers();
  };

  const openEditModal = (record) => {
    setEditingLecturer(record);
    editForm.setFieldsValue({
      email: record.email,
      fullname: record.fullname,
    });
    setEditModalOpen(true);
  };

  const handleUpdate = async (values) => {
    await adminAPI.updateLecturer(editingLecturer._id, values);
    message.success('Cập nhật tài khoản giảng viên thành công');
    setEditModalOpen(false);
    setEditingLecturer(null);
    editForm.resetFields();
    fetchLecturers();
  };

  const columns = [
    { title: 'STT', render: (_, __, i) => i + 1, width: 60 },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Họ tên', dataIndex: 'fullname', key: 'fullname' },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (active, record) => (
        <Switch checked={active} onChange={() => handleToggle(record._id)} checkedChildren="Active" unCheckedChildren="Inactive" />
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
            Cập nhật
          </Button>
          <Button size="small" icon={<ReloadOutlined />} onClick={() => handleResetPassword(record._id, record.fullname)}>
            Reset MK
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <MainLayout menuItems={menuItems} title="Quản lý giảng viên">
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          Tạo tài khoản giảng viên
        </Button>
      </Space>
      <Table columns={columns} dataSource={lecturers} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />

      <Modal title="Tạo tài khoản giảng viên" open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Vui lòng nhập email hợp lệ' }]}>
            <Input placeholder="gv@tlu.edu.vn" />
          </Form.Item>
          <Form.Item name="fullname" label="Họ tên">
            <Input placeholder="Nguyễn Văn A" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Tạo tài khoản
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Cập nhật tài khoản giảng viên"
        open={editModalOpen}
        onCancel={() => { setEditModalOpen(false); setEditingLecturer(null); }}
        footer={null}
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdate}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Vui lòng nhập email hợp lệ' }]}>
            <Input placeholder="gv@tlu.edu.vn" />
          </Form.Item>
          <Form.Item name="fullname" label="Họ tên">
            <Input placeholder="Nguyễn Văn A" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Cập nhật
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </MainLayout>
  );
};

export default LecturerList;
