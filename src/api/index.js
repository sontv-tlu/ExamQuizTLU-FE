import api from './axios';

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const adminAPI = {
  getLecturers: () => api.get('/admin/lecturers'),
  createLecturer: (data) => api.post('/admin/lecturers', data),
  toggleLecturerActive: (id) => api.patch(`/admin/lecturers/${id}/toggle-active`),
  resetLecturerPassword: (id) => api.post(`/admin/lecturers/${id}/reset-password`),
  updateLecturer: (id, data) => api.put(`/admin/lecturers/${id}`, data),
};

export const studentAPI = {
  getStudents: (params) => api.get('/students', { params }),
  createStudent: (data) => api.post('/students', data),
  toggleStudentActive: (id) => api.patch(`/students/${id}/toggle-active`),
  importStudents: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/students/import', formData);
  },
  bulkToggleActive: (studentIds, isActive) =>
    api.patch('/students/bulk-toggle-active', { studentIds, isActive }),
  deleteStudent: (id) => api.delete(`/students/${id}`),
  getStudentsByClass: (classId) => api.get(`/students/by-class/${classId}`),
};

export const classAPI = {
  getClasses: (params) => api.get('/classes', { params }),
  getClassById: (id) => api.get(`/classes/${id}`),
  createClass: (data) => api.post('/classes', data),
  updateClass: (id, data) => api.put(`/classes/${id}`, data),
  importStudents: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/classes/import-students', formData);
  },
};

export const testAPI = {
  getTests: (params) => api.get('/tests', { params }),
  getTestById: (id) => api.get(`/tests/${id}`),
  createTest: (data) => api.post('/tests', data),
  updateTest: (id, data) => api.put(`/tests/${id}`, data),
  addStudentsToTest: (id, studentIds) => api.post(`/tests/${id}/students`, { studentIds }),
  removeStudentsFromTest: (id, studentIds) => api.delete(`/tests/${id}/students`, { data: { studentIds } }),
  importQuestions: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/tests/${id}/questions/import`, formData);
  },
  importAnswers: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/tests/${id}/answers/import`, formData);
  },
  getMyTests: (params) => api.get('/tests/my-tests', { params }),
};

export const attemptAPI = {
  startTest: (testId, password) => api.post(`/attempts/start/${testId}`, { password }),
  getAttempt: (id) => api.get(`/attempts/${id}`),
  saveAnswers: (id, answers) => api.put(`/attempts/${id}/answers`, { answers }),
  submitTest: (id) => api.post(`/attempts/${id}/submit`),
  reportScreenshot: (id) => api.post(`/attempts/${id}/screenshot`),
  getResult: (testId) => api.get(`/attempts/result/${testId}`),
};

export const scoreAPI = {
  getFilterOptions: () => api.get('/scores/filter-options'),
  getScores: (params) => api.get('/scores', { params }),
  getAttemptDetail: (params) => api.get('/scores/attempt-detail', { params }),
  exportScores: (params) =>
    api.get('/scores/export', { params, responseType: 'blob' }),
};
