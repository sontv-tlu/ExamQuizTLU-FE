import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/auth/Login';
import LecturerList from './pages/admin/LecturerList';
import StudentList from './pages/lecturer/StudentList';
import ClassList from './pages/lecturer/ClassList';
import ClassForm from './pages/lecturer/ClassForm';
import ClassDetail from './pages/lecturer/ClassDetail';
import TestList from './pages/lecturer/TestList';
import TestForm from './pages/lecturer/TestForm';
import ScoreManagement from './pages/lecturer/ScoreManagement';
import ChangePassword from './pages/lecturer/ChangePassword';
import StudentTestList from './pages/student/StudentTestList';
import TakeTest from './pages/student/TakeTest';
import TestResult from './pages/student/TestResult';

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={
        <ProtectedRoute roles={['admin']}>
          <LecturerList />
        </ProtectedRoute>
      } />

      <Route path="/lecturer" element={<Navigate to="/lecturer/students" replace />} />
      <Route path="/lecturer/students" element={
        <ProtectedRoute roles={['lecturer']}>
          <StudentList />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/classes" element={
        <ProtectedRoute roles={['lecturer']}>
          <ClassList />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/classes/create" element={
        <ProtectedRoute roles={['lecturer']}>
          <ClassForm />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/classes/:id" element={
        <ProtectedRoute roles={['lecturer']}>
          <ClassDetail />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/classes/:id/edit" element={
        <ProtectedRoute roles={['lecturer']}>
          <ClassForm />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/tests" element={
        <ProtectedRoute roles={['lecturer']}>
          <TestList />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/tests/create" element={
        <ProtectedRoute roles={['lecturer']}>
          <TestForm />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/tests/:id/edit" element={
        <ProtectedRoute roles={['lecturer']}>
          <TestForm />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/scores" element={
        <ProtectedRoute roles={['lecturer']}>
          <ScoreManagement />
        </ProtectedRoute>
      } />
      <Route path="/lecturer/change-password" element={
        <ProtectedRoute roles={['lecturer']}>
          <ChangePassword />
        </ProtectedRoute>
      } />

      <Route path="/student" element={
        <ProtectedRoute roles={['student']}>
          <StudentTestList />
        </ProtectedRoute>
      } />
      <Route path="/student/test/:attemptId" element={
        <ProtectedRoute roles={['student']}>
          <TakeTest />
        </ProtectedRoute>
      } />
      <Route path="/student/result/:testId" element={
        <ProtectedRoute roles={['student']}>
          <TestResult />
        </ProtectedRoute>
      } />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
