import { useState, useEffect } from 'react';
import { Card, Result, Spin, Button, Statistic, Row, Col } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { attemptAPI } from '../../api';

const TestResult = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    attemptAPI.getResult(testId).then((res) => {
      setResult(res.data.data);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [testId]);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  if (!result) {
    return (
      <Card style={{ maxWidth: 600, margin: '50px auto' }}>
        <Result status="info" title="Chưa có kết quả" extra={<Button onClick={() => navigate('/student')}>Quay lại</Button>} />
      </Card>
    );
  }

  const statusMap = {
    submitted: 'success',
    expired: 'warning',
    in_progress: 'info',
  };

  const titleMap = {
    submitted: 'Đã nộp bài thành công',
    expired: 'Hết thời gian làm bài',
    in_progress: 'Đang làm bài',
  };

  return (
    <Card style={{ maxWidth: 600, margin: '50px auto' }}>
      <Result
        status={statusMap[result.status] || 'info'}
        title={titleMap[result.status] || 'Kết quả bài test'}
        subTitle={result.testName}
        extra={<Button type="primary" onClick={() => navigate('/student')}>Quay lại danh sách</Button>}
      >
        <Row gutter={16} justify="center">
          <Col>
            <Statistic title="Số câu đúng" value={`${result.correctCount} / ${result.totalQuestions}`} />
          </Col>
          <Col>
            <Statistic title="Điểm (thang 10)" value={result.score} precision={2} valueStyle={{ color: result.score >= 5 ? '#3f8600' : '#cf1322' }} />
          </Col>
        </Row>
      </Result>
    </Card>
  );
};

export default TestResult;
