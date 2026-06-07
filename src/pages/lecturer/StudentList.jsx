import { useState, useEffect } from 'react';
import { Table, Button, Switch, Input, Modal, Form, Select, Upload, message, Space } from 'antd';
import { PlusOutlined, UploadOutlined, SearchOutlined, DeleteOutlined } from '@ant-design/icons';
import MainLayout from '../../components/MainLayout';
import { studentAPI, classAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchStudents = async (searchVal = search, classId = classFilter) => {
    setLoading(true);
    try {
      const params = { search: searchVal };
      if (classId) params.classId = classId;
      const res = await studentAPI.getStudents(params);
      setStudents(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    const res = await classAPI.getClasses();
    setClasses(res.data.data);
  };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const handleToggle = async (id) => {
    await studentAPI.toggleStudentActive(id);
    message.success('Cập nhật trạng thái thành công');
    fetchStudents();
  };

  const handleBulkToggle = (isActive) => {
    if (selectedRowKeys.length === 0) {
      message.warning('Vui lòng chọn sinh viên');
      return;
    }
    Modal.confirm({
      title: isActive ? 'Kích hoạt tài khoản' : 'Vô hiệu hóa tài khoản',
      content: `Bạn có chắc muốn ${isActive ? 'kích hoạt' : 'vô hiệu hóa'} ${selectedRowKeys.length} tài khoản đã chọn?`,
      onOk: async () => {
        await studentAPI.bulkToggleActive(selectedRowKeys, isActive);
        message.success('Cập nhật trạng thái thành công');
        setSelectedRowKeys([]);
        fetchStudents();
      },
    });
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: 'Xóa tài khoản sinh viên',
      content: `Bạn có chắc muốn xóa tài khoản "${record.fullname}" (${record.studentCode})? Hành động này không thể hoàn tác.`,
      okText: 'Xóa',
      okType: 'danger',
      onOk: async () => {
        await studentAPI.deleteStudent(record._id);
        message.success('Xóa tài khoản sinh viên thành công');
        setSelectedRowKeys((keys) => keys.filter((k) => k !== record._id));
        fetchStudents();
      },
    });
  };

  const handleCreate = async (values) => {
    await studentAPI.createStudent(values);
    message.success('Tạo tài khoản sinh viên thành công');
    setModalOpen(false);
    form.resetFields();
    fetchStudents();
  };

  const handleImport = async (file) => {
    const res = await studentAPI.importStudents(file);
    const data = res.data.data;
    if (data.failed > 0) {
      Modal.warning({
        title: 'Import hoàn tất với lỗi',
        content: (
          <div>
            <p>Thành công: {data.success}, Thất bại: {data.failed}</p>
            {data.errors?.map((e, i) => (
              <p key={i}>Dòng {e.row}: {e.message}</p>
            ))}
          </div>
        ),
        width: 500,
      });
    } else {
      message.success(`Import thành công ${data.success} sinh viên`);
    }
    setImportModalOpen(false);
    fetchStudents();
    return false;
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
  };

  const columns = [
    { title: 'STT', render: (_, __, i) => i + 1, width: 60 },
    { title: 'Mã sinh viên', dataIndex: 'studentCode', key: 'studentCode' },
    { title: 'Họ tên', dataIndex: 'fullname', key: 'fullname' },
    { title: 'Lớp', render: (_, r) => r.classId?.name || '-', key: 'class' },
    {
      title: 'Hành động',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space>
          <Switch
            checked={record.isActive}
            onChange={() => handleToggle(record._id)}
            checkedChildren="Active"
            unCheckedChildren="Inactive"
          />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record)} />
        </Space>
      ),
    },
  ];

  return (
    <MainLayout menuItems={lecturerMenuItems} title="Quản lý tài khoản sinh viên">
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          placeholder="Tìm theo mã sinh viên"
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onPressEnter={() => fetchStudents(search, classFilter)}
          style={{ width: 250 }}
          allowClear
        />
        <Select
          placeholder="Lọc theo lớp"
          allowClear
          style={{ width: 200 }}
          value={classFilter || undefined}
          onChange={(v) => {
            setClassFilter(v || '');
            fetchStudents(search, v || '');
          }}
        >
          {classes.map((c) => (
            <Select.Option key={c._id} value={c._id}>{c.name} - {c.academicYear}</Select.Option>
          ))}
        </Select>
        <Button onClick={() => fetchStudents(search, classFilter)}>Tìm kiếm</Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          Tạo tài khoản
        </Button>
        <Button icon={<UploadOutlined />} onClick={() => setImportModalOpen(true)}>
          Import Excel
        </Button>
        {selectedRowKeys.length > 0 && (
          <>
            <Button type="primary" onClick={() => handleBulkToggle(true)}>
              Active ({selectedRowKeys.length})
            </Button>
            <Button danger onClick={() => handleBulkToggle(false)}>
              Deactive ({selectedRowKeys.length})
            </Button>
          </>
        )}
      </Space>
      <Table
        rowSelection={rowSelection}
        columns={columns}
        dataSource={students}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal title="Tạo tài khoản sinh viên" open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ password: '123456' }}>
          <Form.Item name="studentCode" label="Mã sinh viên" rules={[{ required: true, message: 'Vui lòng nhập mã sinh viên' }]}>
            <Input placeholder="20201234" />
          </Form.Item>
          <Form.Item name="fullname" label="Họ tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
            <Input placeholder="Nguyễn Văn A" />
          </Form.Item>
          <Form.Item name="classId" label="Lớp">
            <Select placeholder="Chọn lớp" allowClear>
              {classes.map((c) => (
                <Select.Option key={c._id} value={c._id}>{c.name} - {c.academicYear} HK{c.semester}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="password" label="Mật khẩu">
            <Input.Password placeholder="Mặc định: 123456" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>Tạo tài khoản</Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="Import sinh viên từ Excel" open={importModalOpen} onCancel={() => setImportModalOpen(false)} footer={null}>
        <p style={{ marginBottom: 16, color: '#666' }}>
          File Excel cần có các cột: Số thứ tự, Mã sinh viên, Lớp, Họ tên, Password
        </p>
        <Upload beforeUpload={handleImport} accept=".xlsx,.xls" showUploadList={false}>
          <Button icon={<UploadOutlined />}>Chọn file Excel</Button>
        </Upload>
      </Modal>
    </MainLayout>
  );
};

export default StudentList;
