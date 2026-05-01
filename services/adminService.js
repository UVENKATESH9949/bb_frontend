// services/adminService.js
// Centralized API layer for all Admin Panel calls
// Base URL comes from utils/api.js Axios instance

import api from '../utils/api';

// ═══════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════
export const adminLogin = (email, password) =>
  api.post('/admin/login', { email, password });

export const adminLogout = () =>
  api.post('/admin/logout');

// ═══════════════════════════════════════════════
// DASHBOARD
// NOTE: Your current /api/admin/dashboard returns null data.
// This service is ready — wire it up once you add getDashboardStats()
// to your AdminController + AdminService in the backend.
// ═══════════════════════════════════════════════
export const getDashboardStats = () =>
  api.get('/admin/dashboard');

// ═══════════════════════════════════════════════
// QUESTIONS
// ═══════════════════════════════════════════════
export const getQuestions = (params) =>
  api.get('/admin/questions', { params });
// params: { questionType, examCategory, examType, subject, topic,
//           difficultyLevel, language, isActive, isAiGenerated,
//           page, size, sortBy, sortDir }

export const getQuestionById = (id) =>
  api.get(`/admin/questions/${id}`);

export const createMcqQuestion = (data) =>
  api.post('/admin/questions/mcq', data);

export const createFillBlankQuestion = (data) =>
  api.post('/admin/questions/fill-blank', data);

export const createArrangementQuestion = (data) =>
  api.post('/admin/questions/arrangement', data);

export const createImageQuestion = (data) =>
  api.post('/admin/questions/image', data);

export const createCodingQuestion = (data) =>
  api.post('/admin/questions/coding', data);

export const createCodeSnippetQuestion = (data) =>
  api.post('/admin/questions/code-snippet', data);

export const createWritingQuestion = (data) =>
  api.post('/admin/questions/writing', data);

export const createQuestionGroup = (data) =>
  api.post('/admin/questions/groups', data);

export const addQuestionsToGroup = (groupId, data) =>
  api.post(`/admin/questions/groups/${groupId}/questions`, data);

export const updateQuestion = (id, data) =>
  api.put(`/admin/questions/${id}`, data);

export const updateQuestionStatus = (id, isActive) =>
  api.patch(`/admin/questions/${id}/status`, { isActive });

export const bulkUpdateQuestionStatus = (questionIds, isActive) =>
  api.patch('/admin/questions/bulk/status', { questionIds, isActive });

export const deleteQuestion = (id) =>
  api.delete(`/admin/questions/${id}?confirm=true`);

export const bulkDeleteQuestions = (questionIds) =>
  api.delete('/admin/questions/bulk?confirm=true', { data: { questionIds } });

// ═══════════════════════════════════════════════
// TEST CASES & SOLUTION STEPS
// ═══════════════════════════════════════════════
export const addTestCases = (questionId, testCases) =>
  api.post(`/admin/questions/${questionId}/testcases`, testCases);

export const updateTestCase = (questionId, testCaseId, data) =>
  api.put(`/admin/questions/${questionId}/testcases/${testCaseId}`, data);

export const deleteTestCase = (questionId, testCaseId) =>
  api.delete(`/admin/questions/${questionId}/testcases/${testCaseId}`);

export const addSolutionSteps = (questionId, steps) =>
  api.post(`/admin/questions/${questionId}/steps`, steps);

export const updateSolutionStep = (questionId, stepId, data) =>
  api.put(`/admin/questions/${questionId}/steps/${stepId}`, data);

export const deleteSolutionStep = (questionId, stepId) =>
  api.delete(`/admin/questions/${questionId}/steps/${stepId}`);

// ═══════════════════════════════════════════════
// BULK IMPORT
// ═══════════════════════════════════════════════
export const validateJsonImport = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/admin/questions/bulk/validate/json', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const validateCsvImport = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/admin/questions/bulk/validate/csv', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const confirmJsonImport = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/admin/questions/bulk/confirm/json', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const confirmCsvImport = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/admin/questions/bulk/confirm/csv', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const downloadJsonTemplate = () =>
  api.get('/admin/questions/bulk/template/json', { responseType: 'blob' });

export const downloadCsvTemplate = () =>
  api.get('/admin/questions/bulk/template/csv', { responseType: 'blob' });

// ═══════════════════════════════════════════════
// EXAM PATTERNS
// ═══════════════════════════════════════════════
export const getExamPatternById = (id) =>
  api.get(`/admin/exam-patterns/${id}`);

export const getPatternsByExamType = (examType) =>
  api.get(`/admin/exam-patterns/exam/${examType}`);

export const getPatternsByExamTypeAndRound = (examType, roundName) =>
  api.get(`/admin/exam-patterns/exam/${examType}/round`, { params: { roundName } });

export const getCompulsoryPatterns = (examType) =>
  api.get(`/admin/exam-patterns/exam/${examType}/compulsory`);

export const createExamPattern = (data) =>
  api.post('/admin/exam-patterns', data);

export const updateExamPattern = (id, data) =>
  api.put(`/admin/exam-patterns/${id}`, data);

export const deactivateExamPattern = (id) =>
  api.delete(`/admin/exam-patterns/${id}`);

export const addQuestionToGroup = (groupId, payload) =>
  api.post(`/admin/questions/groups/${groupId}/questions`, payload);

export const getQuestionGroup = (groupId) =>
  api.get(`/admin/questions/groups/${groupId}`);

// ═══════════════════════════════════════════════
// FILE UPLOADS
// ═══════════════════════════════════════════════
export const uploadImage = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/admin/upload/image', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const uploadBulkImages = (zipFile) => {
  const form = new FormData();
  form.append('file', zipFile);
  return api.post('/admin/upload/images/bulk', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const uploadAudio = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/admin/upload/audio', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteUploadedFile = (fileUrl) =>
  api.delete('/admin/upload', { params: { fileUrl } });

// ═══════════════════════════════════════════════
// USER MANAGEMENT
// NOTE: GET /api/admin/users and GET /api/admin/users/{id}
// are NOT yet in your backend. These are placeholder calls.
// Add these endpoints to AdminController when you're ready.
// ═══════════════════════════════════════════════
export const getUsers = (params) =>
  api.get('/admin/users', { params });
// params: { page, size, search, role }

export const getUserById = (userId) =>
  api.get(`/admin/users/${userId}`);

export const forceLogoutUser = (userId) =>
  api.delete(`/admin/users/${userId}/session`);

// ═══════════════════════════════════════════════
// MOCK DATA (used by analytics until backend adds stats)
// ═══════════════════════════════════════════════
export const getMockHistory = (userId) =>
  api.get('/mock/history', { params: { userId } });