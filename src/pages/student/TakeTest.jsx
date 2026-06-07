import { useState, useEffect, useCallback, useRef } from 'react';
import { Radio, Button, message, Modal, Spin, Typography, Drawer } from 'antd';
import { UnorderedListOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { attemptAPI } from '../../api';
import { useAntiCopy, useScreenshotDetection } from '../../hooks/useTestProtection';

const { Title, Text } = Typography;

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const TakeTest = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [questionListOpen, setQuestionListOpen] = useState(false);
  const saveTimerRef = useRef(null);
  const countdownRef = useRef(null);
  const answersRef = useRef({});
  const autoSubmittedRef = useRef(false);
  const questionRefs = useRef({});

  useAntiCopy(true);
  useScreenshotDetection(attemptId, !loading && Boolean(attempt));

  const loadAttempt = useCallback(async () => {
    try {
      const res = await attemptAPI.getAttempt(attemptId);
      const data = res.data.data;

      if (data.finished) {
        navigate(`/student/result/${data.attempt.testId}`);
        return;
      }

      setAttempt(data.attempt);
      setQuestions(data.questions);
      setRemainingSeconds(data.remainingSeconds);

      const answerMap = {};
      data.attempt.answers.forEach((a) => {
        answerMap[a.questionId] = a.selected;
      });
      setAnswers(answerMap);
      answersRef.current = answerMap;
    } finally {
      setLoading(false);
    }
  }, [attemptId, navigate]);

  useEffect(() => {
    loadAttempt();
  }, [loadAttempt]);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    if (remainingSeconds <= 0 || loading) return;

    countdownRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            handleAutoSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownRef.current);
  }, [attemptId, loading]);

  const saveAnswers = useCallback(async (currentAnswers) => {
    const answerArr = Object.entries(currentAnswers).map(([questionId, selected]) => ({
      questionId,
      selected,
    }));
    try {
      await attemptAPI.saveAnswers(attemptId, answerArr);
    } catch {
      // ignore save errors during test
    }
  }, [attemptId]);

  const handleAnswerChange = (questionId, value) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => saveAnswers(newAnswers), 1000);
  };

  const scrollToQuestion = (questionId) => {
    setQuestionListOpen(false);
    const el = questionRefs.current[questionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = () => {
    Modal.confirm({
      title: 'Nộp bài',
      content: 'Bạn có chắc chắn muốn nộp bài? Sau khi nộp bạn không thể sửa lại.',
      onOk: async () => {
        await saveAnswers(answers);
        const res = await attemptAPI.submitTest(attemptId);
        message.success(`Nộp bài thành công! Điểm: ${res.data.data.score}/10`);
        navigate(`/student/result/${attempt.testId}`);
      },
    });
  };

  const handleAutoSubmit = async () => {
    try {
      await saveAnswers(answersRef.current);
      await attemptAPI.submitTest(attemptId);
      message.warning('Hết thời gian làm bài. Bài test đã được tự động nộp.');
      navigate(`/student/result/${attempt?.testId}`);
    } catch {
      navigate('/student');
    }
  };

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  const answeredCount = Object.keys(answers).filter((k) => answers[k]).length;

  return (
    <div className="no-copy" style={{ maxWidth: 900, margin: '0 auto', padding: '0 16px' }}>
      <div className="test-timer">
        <div>
          <Title level={4} style={{ margin: 0 }}>Làm bài test</Title>
          <Text type="secondary">Đã trả lời: {answeredCount}/{questions.length}</Text>
        </div>
        <div style={{ textAlign: 'right' }}>
          <Text className={remainingSeconds < 300 ? 'timer-warning' : ''} style={{ fontSize: 24, fontWeight: 700 }}>
            {formatTime(remainingSeconds)}
          </Text>
          <br />
          <Button
            icon={<UnorderedListOutlined />}
            onClick={() => setQuestionListOpen(true)}
            style={{ marginTop: 8, marginRight: 8 }}
          >
            Danh sách câu hỏi
          </Button>
          <Button type="primary" danger onClick={handleSubmit} style={{ marginTop: 8 }}>
            Nộp bài
          </Button>
        </div>
      </div>

      <Drawer
        title="Danh sách câu hỏi"
        placement="right"
        open={questionListOpen}
        onClose={() => setQuestionListOpen(false)}
        width={280}
      >
        <div className="question-nav-list">
          {questions.map((q, index) => {
            const isAnswered = Boolean(answers[q._id]);
            return (
              <button
                key={q._id}
                type="button"
                className={`question-nav-item ${isAnswered ? 'answered' : 'unanswered'}`}
                onClick={() => scrollToQuestion(q._id)}
              >
                Câu {q.order || index + 1}
              </button>
            );
          })}
        </div>
        <div style={{ marginTop: 16, fontSize: 13, color: '#666' }}>
          <span className="question-nav-legend answered" style={{ padding: '2px 8px', borderRadius: 4, marginRight: 8 }}>Đã trả lời</span>
          <span className="question-nav-legend unanswered" style={{ padding: '2px 8px', borderRadius: 4 }}>Chưa trả lời</span>
        </div>
      </Drawer>

      <div style={{ padding: '24px 0' }}>
        {questions.map((q, index) => (
          <div
            key={q._id}
            ref={(el) => { questionRefs.current[q._id] = el; }}
            className="question-card"
          >
            <div className="question-number">Câu {q.order || index + 1}</div>
            <div className="question-content">{q.content}</div>
            <Radio.Group
              value={answers[q._id]}
              onChange={(e) => handleAnswerChange(q._id, e.target.value)}
            >
              {q.options.map((opt) => (
                <div key={opt.key} style={{ marginBottom: 8 }}>
                  <Radio value={opt.key}>
                    <strong>{opt.key}.</strong> {opt.text}
                  </Radio>
                </div>
              ))}
            </Radio.Group>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', padding: '24px 0' }}>
        <Button type="primary" danger size="large" onClick={handleSubmit}>
          Nộp bài
        </Button>
      </div>
    </div>
  );
};

export default TakeTest;
