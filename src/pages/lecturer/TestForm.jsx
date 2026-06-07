import { useState, useEffect } from 'react';
import {
  Form, Input, Select, Button, DatePicker, InputNumber, Card, Table,
  Radio, Upload, Modal, Checkbox, message, Space, Tabs, Divider,
} from 'antd';
import { PlusOutlined, UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import MainLayout from '../../components/MainLayout';
import { testAPI, classAPI, studentAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';

import { ACADEMIC_YEARS } from '../../utils/academicYears';

const TestForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [questions, setQuestions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [classStudents, setClassStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [testStudentIds, setTestStudentIds] = useState([]);
  const [testStudents, setTestStudents] = useState([]);
  const [selectedRemoveIds, setSelectedRemoveIds] = useState([]);
  const [savedTestId, setSavedTestId] = useState(id || null);

  const loadTestStudents = (studentList) => {
    const students = (studentList || []).map((s) => ({
      _id: s._id || s,
      fullname: s.fullname || '',
      studentCode: s.studentCode || '',
    }));
    setTestStudents(students);
    setTestStudentIds(students.map((s) => s._id));
  };

  useEffect(() => {
    classAPI.getClasses().then((res) => setClasses(res.data.data));
  }, []);

  useEffect(() => {
    if (isEdit) {
      testAPI.getTestById(id).then((res) => {
        const { test, questions: qs } = res.data.data;
        form.setFieldsValue({
          name: test.name,
          classId: test.classId?._id,
          academicYear: test.academicYear,
          semester: test.semester,
          duration: test.duration,
          startTime: dayjs(test.startTime),
          endTime: dayjs(test.endTime),
          password: test.password,
        });
        setQuestions(qs.map((q, i) => ({ ...q, key: q._id || i })));
        loadTestStudents(test.studentIds);
        setSavedTestId(test._id);
      });
    }
  }, [id, isEdit, form]);

  const addQuestion = (type = 'single_choice') => {
    const order = questions.length + 1;
    const options = type === 'yes_no'
      ? [{ key: 'A', text: 'Yes' }, { key: 'B', text: 'No' }]
      : [
          { key: 'A', text: '' }, { key: 'B', text: '' },
          { key: 'C', text: '' }, { key: 'D', text: '' },
        ];
    setQuestions([...questions, { key: Date.now(), content: '', type, options, correctAnswer: '', order }]);
  };

  const updateQuestion = (key, field, value) => {
    setQuestions(questions.map((q) => (q.key === key ? { ...q, [field]: value } : q)));
  };

  const updateOption = (key, optKey, text) => {
    setQuestions(questions.map((q) => {
      if (q.key !== key) return q;
      return { ...q, options: q.options.map((o) => (o.key === optKey ? { ...o, text } : o)) };
    }));
  };

  const removeQuestion = (key) => {
    setQuestions(questions.filter((q) => q.key !== key).map((q, i) => ({ ...q, order: i + 1 })));
  };

  const handleImportQuestions = async (file) => {
    const testId = savedTestId;
    if (!testId) {
      message.warning('Vui lòng lưu bài test trước khi import câu hỏi');
      return false;
    }
    const res = await testAPI.importQuestions(testId, file);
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
      message.success(res.data.message);
    }
    const refreshed = await testAPI.getTestById(testId);
    setQuestions(refreshed.data.data.questions.map((q, i) => ({ ...q, key: q._id || i })));
    return false;
  };

  const handleImportAnswers = async (file) => {
    const testId = savedTestId;
    if (!testId) {
      message.warning('Vui lòng lưu bài test trước khi import đáp án');
      return false;
    }
    const res = await testAPI.importAnswers(testId, file);
    message.success(res.data.message);
    const refreshed = await testAPI.getTestById(testId);
    setQuestions(refreshed.data.data.questions.map((q, i) => ({ ...q, key: q._id || i })));
    return false;
  };

  const handleClassSelect = async (classId) => {
    setSelectedClassId(classId);
    if (classId) {
      const res = await studentAPI.getStudentsByClass(classId);
      setClassStudents(res.data.data);
    } else {
      setClassStudents([]);
    }
  };

  const handleAddStudents = async () => {
    const testId = savedTestId;
    if (!testId) {
      message.warning('Vui lòng lưu bài test trước');
      return;
    }
    await testAPI.addStudentsToTest(testId, selectedStudentIds);
    const refreshed = await testAPI.getTestById(testId);
    loadTestStudents(refreshed.data.data.test.studentIds);
    message.success('Thêm sinh viên thành công');
    setStudentModalOpen(false);
    setSelectedStudentIds([]);
  };

  const handleRemoveStudents = () => {
    if (selectedRemoveIds.length === 0) {
      message.warning('Vui lòng chọn sinh viên cần xóa');
      return;
    }
    Modal.confirm({
      title: 'Xóa sinh viên khỏi bài test',
      content: `Bạn có chắc muốn xóa ${selectedRemoveIds.length} sinh viên khỏi bài test? Sinh viên sẽ không thể truy cập bài test này. Các dữ liệu khác (điểm, bài làm...) vẫn được giữ nguyên.`,
      okText: 'Xóa',
      okType: 'danger',
      onOk: async () => {
        const testId = savedTestId;
        await testAPI.removeStudentsFromTest(testId, selectedRemoveIds);
        const refreshed = await testAPI.getTestById(testId);
        loadTestStudents(refreshed.data.data.test.studentIds);
        setSelectedRemoveIds([]);
        message.success('Xóa sinh viên khỏi bài test thành công');
      },
    });
  };

  const handleSubmit = async (values) => {
    if (questions.length === 0 && !isEdit) {
      message.warning('Vui lòng thêm ít nhất một câu hỏi');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: values.name,
        classId: values.classId,
        academicYear: values.academicYear,
        semester: values.semester,
        duration: values.duration || 3600,
        startTime: values.startTime.toISOString(),
        endTime: values.endTime.toISOString(),
        password: values.password,
        questions: questions.map((q, i) => ({
          content: q.content,
          type: q.type,
          options: q.options,
          correctAnswer: q.correctAnswer,
          order: i + 1,
        })),
        studentIds: testStudentIds,
      };

      if (isEdit) {
        await testAPI.updateTest(id, payload);
        message.success('Cập nhật bài test thành công');
      } else {
        const res = await testAPI.createTest(payload);
        setSavedTestId(res.data.data._id);
        message.success('Tạo bài test thành công');
        navigate(`/lecturer/tests/${res.data.data._id}/edit`);
      }
    } finally {
      setLoading(false);
    }
  };

  const questionColumns = [
    { title: 'STT', render: (_, __, i) => i + 1, width: 50 },
    {
      title: 'Câu hỏi',
      width: 300,
      render: (_, record) => (
        <Input.TextArea
          value={record.content}
          onChange={(e) => updateQuestion(record.key, 'content', e.target.value)}
          rows={2}
          placeholder="Nội dung câu hỏi"
        />
      ),
    },
    {
      title: 'Loại',
      width: 120,
      render: (_, record) => (
        <Select value={record.type} onChange={(v) => {
          const opts = v === 'yes_no'
            ? [{ key: 'A', text: 'Yes' }, { key: 'B', text: 'No' }]
            : [{ key: 'A', text: '' }, { key: 'B', text: '' }, { key: 'C', text: '' }, { key: 'D', text: '' }];
          updateQuestion(record.key, 'type', v);
          setQuestions((prev) => prev.map((q) => q.key === record.key ? { ...q, type: v, options: opts } : q));
        }} style={{ width: '100%' }}>
          <Select.Option value="single_choice">4 đáp án</Select.Option>
          <Select.Option value="yes_no">Yes/No</Select.Option>
        </Select>
      ),
    },
    {
      title: 'Đáp án',
      render: (_, record) => (
        <div>
          {record.options.map((opt) => (
            <div key={opt.key} style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
              <span style={{ width: 20 }}>{opt.key}.</span>
              <Input
                size="small"
                value={opt.text}
                onChange={(e) => updateOption(record.key, opt.key, e.target.value)}
                style={{ flex: 1 }}
                disabled={record.type === 'yes_no'}
              />
            </div>
          ))}
          <Radio.Group
            value={record.correctAnswer}
            onChange={(e) => updateQuestion(record.key, 'correctAnswer', e.target.value)}
            size="small"
          >
            {record.options.map((opt) => (
              <Radio key={opt.key} value={opt.key}>{opt.key}</Radio>
            ))}
          </Radio.Group>
        </div>
      ),
    },
    {
      title: 'Đáp án đúng',
      width: 150,
      render: (_, record) => {
        const correct = record.options.find((o) => o.key === record.correctAnswer);
        return correct ? (
          <span style={{ color: '#52c41a', fontWeight: 600 }}>
            {correct.key}. {correct.text || '(trống)'}
          </span>
        ) : (
          <span style={{ color: '#999' }}>Chưa chọn</span>
        );
      },
    },
    {
      title: '',
      width: 50,
      render: (_, record) => (
        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeQuestion(record.key)} />
      ),
    },
  ];

  const studentColumns = [
    { title: 'STT', render: (_, __, i) => i + 1, width: 60 },
    { title: 'Mã sinh viên', dataIndex: 'studentCode' },
    { title: 'Họ và tên', dataIndex: 'fullname' },
  ];

  const studentRowSelection = {
    selectedRowKeys: selectedRemoveIds,
    onChange: setSelectedRemoveIds,
  };

  const tabItems = [
    {
      key: 'info',
      label: 'Thông tin bài test',
      children: (
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Space wrap style={{ width: '100%' }}>
            <Form.Item name="name" label="Tên bài test" rules={[{ required: true }]} style={{ width: 300 }}>
              <Input placeholder="Test 1" />
            </Form.Item>
            <Form.Item name="classId" label="Lớp" rules={[{ required: true }]} style={{ width: 200 }}>
              <Select placeholder="Chọn lớp">
                {classes.map((c) => <Select.Option key={c._id} value={c._id}>{c.name}</Select.Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="academicYear" label="Năm học" rules={[{ required: true }]} style={{ width: 150 }}>
              <Select>{ACADEMIC_YEARS.map((y) => <Select.Option key={y} value={y}>{y}</Select.Option>)}</Select>
            </Form.Item>
            <Form.Item name="semester" label="Học kỳ" rules={[{ required: true }]} style={{ width: 120 }}>
              <Select>
                <Select.Option value={1}>HK1</Select.Option>
                <Select.Option value={2}>HK2</Select.Option>
                <Select.Option value={3}>HK3</Select.Option>
              </Select>
            </Form.Item>
          </Space>
          <Space wrap style={{ width: '100%' }}>
            <Form.Item name="duration" label="Thời gian làm bài (giây)" initialValue={3600} style={{ width: 200 }}>
              <InputNumber min={60} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="startTime" label="Thời gian mở bài" rules={[{ required: true }]} style={{ width: 220 }}>
              <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="endTime" label="Thời gian đóng bài" rules={[{ required: true }]} style={{ width: 220 }}>
              <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="password" label="Mật khẩu bài test" rules={[{ required: true }]} style={{ width: 200 }}>
              <Input.Password />
            </Form.Item>
          </Space>
          <Space style={{ marginBottom: 16 }}>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? 'Cập nhật thông tin' : 'Tạo bài test'}
            </Button>
            <Button onClick={() => setStudentModalOpen(true)} disabled={!savedTestId}>
              Thêm sinh viên ({testStudentIds.length})
            </Button>
            <Button onClick={() => navigate('/lecturer/tests')}>Quay lại</Button>
          </Space>
        </Form>
      ),
    },
    {
      key: 'questions',
      label: `Câu hỏi (${questions.length})`,
      children: (
        <div>
          <Space style={{ marginBottom: 16 }}>
            <Button icon={<PlusOutlined />} onClick={() => addQuestion('single_choice')}>Thêm câu 4 đáp án</Button>
            <Button icon={<PlusOutlined />} onClick={() => addQuestion('yes_no')}>Thêm câu Yes/No</Button>
            <Upload beforeUpload={handleImportQuestions} accept=".xlsx,.xls" showUploadList={false}>
              <Button icon={<UploadOutlined />} disabled={!savedTestId}>Import câu hỏi</Button>
            </Upload>
            <Upload beforeUpload={handleImportAnswers} accept=".xlsx,.xls" showUploadList={false}>
              <Button icon={<UploadOutlined />} disabled={!savedTestId}>Import đáp án</Button>
            </Upload>
          </Space>
          <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
            File Excel gồm 5 cột: STT, Câu hỏi, Loại (4 đáp án / Yes/No), Đáp án (mỗi đáp án một dòng trong ô: A. ..., B. ...), Đáp án đúng (A/B/C/D). Mỗi dòng STT = 1 câu hỏi.
          </p>
          <Table columns={questionColumns} dataSource={questions} pagination={{ pageSize: 5 }} scroll={{ x: 1100 }} />
          {questions.length > 0 && (
            <Button type="primary" style={{ marginTop: 16 }} loading={loading} onClick={() => form.submit()}>
              Lưu câu hỏi
            </Button>
          )}
        </div>
      ),
    },
    ...(isEdit ? [{
      key: 'students',
      label: `Sinh viên (${testStudents.length})`,
      children: (
        <div>
          <Space style={{ marginBottom: 16 }}>
            <Button onClick={() => setStudentModalOpen(true)}>
              Thêm sinh viên
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRemoveIds.length === 0}
              onClick={handleRemoveStudents}
            >
              Xóa khỏi bài test ({selectedRemoveIds.length})
            </Button>
          </Space>
          <Table
            rowSelection={studentRowSelection}
            columns={studentColumns}
            dataSource={testStudents}
            rowKey="_id"
            pagination={{ pageSize: 10 }}
          />
        </div>
      ),
    }] : []),
  ];

  return (
    <MainLayout menuItems={lecturerMenuItems} title={isEdit ? 'Cập nhật bài test' : 'Tạo bài test'}>
      <Card>
        <Tabs items={tabItems} />
      </Card>

      <Modal
        title="Thêm sinh viên vào bài test"
        open={studentModalOpen}
        onCancel={() => setStudentModalOpen(false)}
        onOk={handleAddStudents}
        okText="Thêm sinh viên"
        width={500}
      >
        <Select
          placeholder="Chọn lớp"
          style={{ width: '100%', marginBottom: 16 }}
          value={selectedClassId || undefined}
          onChange={handleClassSelect}
        >
          {classes.map((c) => <Select.Option key={c._id} value={c._id}>{c.name} - {c.academicYear}</Select.Option>)}
        </Select>
        {classStudents.length > 0 && (
          <>
            <Checkbox
              indeterminate={selectedStudentIds.length > 0 && selectedStudentIds.length < classStudents.length}
              checked={selectedStudentIds.length === classStudents.length}
              onChange={(e) => setSelectedStudentIds(e.target.checked ? classStudents.map((s) => s._id) : [])}
            >
              Chọn tất cả
            </Checkbox>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ maxHeight: 300, overflow: 'auto' }}>
              {classStudents.map((s) => (
                <div key={s._id} style={{ padding: '4px 0' }}>
                  <Checkbox
                    checked={selectedStudentIds.includes(s._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedStudentIds([...selectedStudentIds, s._id]);
                      } else {
                        setSelectedStudentIds(selectedStudentIds.filter((id) => id !== s._id));
                      }
                    }}
                  >
                    {s.fullname} ({s.studentCode})
                  </Checkbox>
                </div>
              ))}
            </div>
          </>
        )}
      </Modal>
    </MainLayout>
  );
};

export default TestForm;
