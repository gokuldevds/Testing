import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminCourseSubmissions = lazy(() => import('./pages/AdminCourseSubmissions'));
const AdminQuestionBanks = lazy(() => import('./pages/AdminQuestionBanks'));
const StudentManagement = lazy(() => import('./pages/StudentManagement'));
const CourseManagement = lazy(() => import('./pages/CourseManagement'));
const FacultyManagement = lazy(() => import('./pages/FacultyManagement'));
const BatchManagement = lazy(() => import('./pages/BatchManagement'));
const ChatRoom = lazy(() => import('./pages/ChatRoom'));
const AdminAllotedFaculties = lazy(() => import('./pages/AdminAllotedFaculties'));
const AdminStudentAlloted = lazy(() => import('./pages/AdminStudentAlloted'));
const AdminProfile = lazy(() => import('./pages/AdminProfile'));
const AddAdmin = lazy(() => import('./pages/AddAdmin'));
const FacultyDashboard = lazy(() => import('./pages/FacultyDashboard'));
const FacultyViewCourses = lazy(() => import('./pages/FacultyViewCourses'));
const FacultyEvaluate = lazy(() => import('./pages/FacultyEvaluate'));
const ManageQuestions = lazy(() => import('./pages/ManageQuestions'));
const FacultyChatView = lazy(() => import('./pages/FacultyChatView'));
const FacultyReports = lazy(() => import('./pages/FacultyReports'));
const FacultyViewSubmissions = lazy(() => import('./pages/FacultyViewSubmissions'));
const FacultyProfile = lazy(() => import('./pages/FacultyProfile'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const StudentProfile = lazy(() => import('./pages/StudentProfile'));
const StudentSubmissions = lazy(() => import('./pages/StudentSubmissions'));
const StudentScore = lazy(() => import('./pages/StudentScore'));
const CodingPage = lazy(() => import('./pages/Codingpage'));

const RouteLoader = () => (
  <div className="min-h-screen w-full lms-page-bg flex items-center justify-center">
    <div className="lms-card px-6 py-5 text-sm font-semibold text-slate-600">Loading...</div>
  </div>
);

function App() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/admin-forgot-password" element={<ForgotPassword />} />
        <Route path="/faculty-forgot-password" element={<ForgotPassword />} />
        <Route path="/student-forgot-password" element={<ForgotPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/" element={<AdminLogin />} />
        <Route path="/faculty/login" element={<AdminLogin />} />
        <Route path="/student/login" element={<AdminLogin />} />

        <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/course/:courseId/submissions" element={<ProtectedRoute roles={['admin']}><AdminCourseSubmissions /></ProtectedRoute>} />
        <Route path="/admin/question-banks" element={<ProtectedRoute roles={['admin']}><AdminQuestionBanks /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute roles={['admin']}><StudentManagement /></ProtectedRoute>} />
        <Route path="/admin/courses" element={<ProtectedRoute roles={['admin']}><CourseManagement /></ProtectedRoute>} />
        <Route path="/admin/faculties" element={<ProtectedRoute roles={['admin']}><FacultyManagement /></ProtectedRoute>} />
        <Route path="/admin/batches" element={<ProtectedRoute roles={['admin']}><BatchManagement /></ProtectedRoute>} />
        <Route path="/admin/chats" element={<ProtectedRoute roles={['admin']}><ChatRoom /></ProtectedRoute>} />
        <Route path="/admin/course/:courseId/chat" element={<ProtectedRoute roles={['admin']}><ChatRoom /></ProtectedRoute>} />
        <Route path="/admin/course/:courseId/faculties" element={<ProtectedRoute roles={['admin']}><AdminAllotedFaculties /></ProtectedRoute>} />
        <Route path="/admin/course/:courseId/students" element={<ProtectedRoute roles={['admin']}><AdminStudentAlloted /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute roles={['admin']}><AdminProfile /></ProtectedRoute>} />
        <Route path="/admin/add-admin" element={<ProtectedRoute roles={['admin']}><AddAdmin /></ProtectedRoute>} />

        <Route path="/faculty/dashboard" element={<ProtectedRoute roles={['faculty']}><FacultyDashboard /></ProtectedRoute>} />
        <Route path="/faculty/view-courses" element={<ProtectedRoute roles={['faculty']}><FacultyViewCourses /></ProtectedRoute>} />
        <Route path="/faculty/evaluate/:courseId" element={<ProtectedRoute roles={['faculty']}><FacultyEvaluate /></ProtectedRoute>} />
        <Route path="/faculty/view-courses/:courseId" element={<ProtectedRoute roles={['faculty']}><ManageQuestions /></ProtectedRoute>} />
        <Route path="/faculty/course/:courseId/chat" element={<ProtectedRoute roles={['faculty']}><FacultyChatView /></ProtectedRoute>} />
        <Route path="/faculty/reports" element={<ProtectedRoute roles={['faculty']}><FacultyReports /></ProtectedRoute>} />
        <Route path="/faculty/view-submissions" element={<ProtectedRoute roles={['faculty']}><FacultyViewSubmissions /></ProtectedRoute>} />
        <Route path="/faculty/profile" element={<ProtectedRoute roles={['faculty']}><FacultyProfile /></ProtectedRoute>} />

        <Route path="/student/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/exam/:courseId" element={<ProtectedRoute roles={['student']}><CodingPage /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute roles={['student']}><StudentProfile /></ProtectedRoute>} />
        <Route path="/student/submissions" element={<ProtectedRoute roles={['student']}><StudentSubmissions /></ProtectedRoute>} />
        <Route path="/student/score" element={<ProtectedRoute roles={['student']}><StudentScore /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
