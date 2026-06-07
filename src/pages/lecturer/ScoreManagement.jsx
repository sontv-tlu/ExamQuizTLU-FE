import { useState, useEffect } from 'react';
import { Select, Button, Table, Descriptions, message, Modal, Spin, Tag } from 'antd';
import { DownloadOutlined, SearchOutlined, EyeOutlined } from '@ant-design/icons';
import MainLayout from '../../components/MainLayout';
import { scoreAPI } from '../../api';
import { lecturerMenuItems } from './menuItems';
import { formatDateTime } from '../../utils/academicYears';

const ScoreManagement = () => {
  const [filterOptions, setFilterOptions] = useState({ academicYears: [], classes: [], tests: [] });
  const [filters, setFilters] = useState({ academicYear: '', semester: '', classId: '', testId: '' });
  const [scores, setScores] = useState([]);
  const [testInfo, setTestInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState(null);

  useEffect(() => {
    scoreAPI.getFilterOptions().then((res) => setFilterOptions(res.data.data));
  }, []);

  const filteredClasses = filterOptions.classes.filter((c) => {
    if (filters.academicYear && c.academicYear !== filters.academicYear) return false;
    if (filters.semester && c.semester !== parseInt(filters.semester)) return false;
    return true;
  });

  const filteredTests = filterOptions.tests.filter((t) => {
    if (filters.academicYear && t.academicYear !== filters.academicYear) return false;
    if (filters.semester && t.semester !== parseInt(filters.semester)) return false;
    if (filters.classId && t.classId?._id !== filters.classId) return false;
    return true;
  });

  const handleFetch = async () => {
    if (!filters.testId) {
      message.warning('Vui lòng chọn bài test');
      return;
    }
    setLoading(true);
    try {
      const res = await scoreAPI.getScores(filters);
      setScores(res.data.data.scores);
      setTestInfo(res.data.data.test);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!filters.testId) {
      message.warning('Vui lòng chọn bài test');
      return;
    }
    const res = await scoreAPI.exportScores(filters);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `diem_${testInfo?.name || 'export'}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    message.success('Export thành công');
  };

  const handleViewDetail = async (record) => {
    if (record.status === 'not_started') {
      message.info('Sinh viên chưa làm bài test');
      return;
    }
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const res = await scoreAPI.getAttemptDetail({
        testId: filters.testId,
        studentId: record.studentId,
      });
      setDetailData(res.data.data);
    } catch {
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const columns = [
    { title: 'STT', dataIndex: 'stt', width: 60 },
    { title: 'Mã sinh viên', dataIndex: 'studentCode' },
    { title: 'Họ và tên', dataIndex: 'fullname' },
    {
      title: 'Số câu đúng / Tổng',
      render: (_, r) => `${r.correctCount} / ${r.totalQuestions}`,
    },
    { title: 'Điểm (thang 10)', dataIndex: 'score', render: (v) => v?.toFixed(2) },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (s) => {
        const map = { in_progress: 'Đang làm', submitted: 'Đã nộp', expired: 'Hết giờ', not_started: 'Chưa làm' };
        return map[s] || s;
      },
    },
    {
      title: 'Thời gian bắt đầu',
      dataIndex: 'startAt',
      render: (v) => formatDateTime(v),
    },
    {
      title: 'Thời gian nộp bài',
      dataIndex: 'submittedAt',
      render: (v) => formatDateTime(v),
    },
    {
      title: 'Hành động',
      width: 120,
      render: (_, record) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          disabled={record.status === 'not_started'}
          onClick={() => handleViewDetail(record)}
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <MainLayout menuItems={lecturerMenuItems} title="Quản lý điểm">
      <div className="filter-bar">
        <Select placeholder="Năm học" allowClear style={{ width: 150 }} value={filters.academicYear || undefined} onChange={(v) => setFilters({ ...filters, academicYear: v || '', classId: '', testId: '' })}>
          {filterOptions.academicYears.map((y) => <Select.Option key={y} value={y}>{y}</Select.Option>)}
        </Select>
        <Select placeholder="Học kỳ" allowClear style={{ width: 120 }} value={filters.semester || undefined} onChange={(v) => setFilters({ ...filters, semester: v || '', classId: '', testId: '' })}>
          <Select.Option value={1}>HK1</Select.Option>
          <Select.Option value={2}>HK2</Select.Option>
          <Select.Option value={3}>HK3</Select.Option>
        </Select>
        <Select placeholder="Lớp" allowClear style={{ width: 180 }} value={filters.classId || undefined} onChange={(v) => setFilters({ ...filters, classId: v || '', testId: '' })}>
          {filteredClasses.map((c) => <Select.Option key={c._id} value={c._id}>{c.name}</Select.Option>)}
        </Select>
        <Select placeholder="Bài test" allowClear style={{ width: 200 }} value={filters.testId || undefined} onChange={(v) => setFilters({ ...filters, testId: v || '' })}>
          {filteredTests.map((t) => <Select.Option key={t._id} value={t._id}>{t.name}</Select.Option>)}
        </Select>
        <Button type="primary" icon={<SearchOutlined />} onClick={handleFetch}>Lấy danh sách</Button>
        {scores.length > 0 && (
          <Button icon={<DownloadOutlined />} onClick={handleExport}>Export Excel</Button>
        )}
      </div>

      {testInfo && (
        <Descriptions bordered size="small" style={{ marginBottom: 16 }} column={4}>
          <Descriptions.Item label="Bài test">{testInfo.name}</Descriptions.Item>
          <Descriptions.Item label="Lớp">{testInfo.className}</Descriptions.Item>
          <Descriptions.Item label="Năm học">{testInfo.academicYear}</Descriptions.Item>
          <Descriptions.Item label="Học kỳ">HK{testInfo.semester}</Descriptions.Item>
        </Descriptions>
      )}

      <Table columns={columns} dataSource={scores} rowKey="studentCode" loading={loading} pagination={{ pageSize: 20 }} scroll={{ x: 1200 }} />

      <Modal
        title="Chi tiết bài làm"
        open={detailOpen}
        onCancel={() => { setDetailOpen(false); setDetailData(null); }}
        footer={null}
        width={800}
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
      >
        {detailLoading ? (
          <Spin style={{ display: 'block', margin: '40px auto' }} />
        ) : detailData ? (
          <>
            <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Sinh viên">{detailData.student.fullname} ({detailData.student.studentCode})</Descriptions.Item>
              <Descriptions.Item label="Bài test">{detailData.test.name}</Descriptions.Item>
              <Descriptions.Item label="Điểm">{detailData.attempt.score?.toFixed(2)} / 10</Descriptions.Item>
              <Descriptions.Item label="Số câu đúng">{detailData.attempt.correctCount} / {detailData.attempt.totalQuestions}</Descriptions.Item>
            </Descriptions>
            {detailData.questions.map((q) => (
              <div
                key={q._id}
                className={`attempt-detail-question ${q.isAnswered ? (q.isCorrect ? 'correct' : 'wrong') : 'unanswered'}`}
              >
                <div className="attempt-detail-question-title">
                  Câu {q.order}: {q.content}
                  {q.isAnswered && (
                    <Tag color={q.isCorrect ? 'success' : 'error'} style={{ marginLeft: 8 }}>
                      {q.isCorrect ? 'Đúng' : 'Sai'}
                    </Tag>
                  )}
                </div>
                <div className="attempt-detail-answer">
                  <strong>SV chọn:</strong> {q.studentAnswerText}
                </div>
                <div className="attempt-detail-answer">
                  <strong>Đáp án đúng:</strong> {q.correctAnswerText}
                </div>
              </div>
            ))}
          </>
        ) : null}
      </Modal>
    </MainLayout>
  );
};

export default ScoreManagement;
