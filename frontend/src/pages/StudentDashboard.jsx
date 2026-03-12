import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  GraduationCap,
  FileQuestion,
  ClipboardList,
  Trophy,
  RefreshCw,
  LayoutDashboard,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import StudentNavbar from './StudentNavbar';
import { motion } from 'framer-motion';

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const resp = await axios.get('http://localhost:3000/api/students/courses-with-exams', { headers });

      const list = Array.isArray(resp.data.courses) ? resp.data.courses : [];
      const normalized = list.map((c) => ({
        course_id: c.course_id ?? c.id ?? null,
        course_name: c.course_name ?? c.name ?? '',
        course_code: c.course_code ?? c.code ?? '',
        hasExam: !!(c.hasExam === true || c.hasExam === 1 || c.hasExam === '1' || c.hasExam === 'true'),
      }));
      setCourses(normalized);
    } catch (err) {
      console.error('StudentDashboard fetch error', err?.response?.data || err.message);
      setError('Failed to fetch courses. Please login again.');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const getCourseColor = (index) => {
    const colors = [
      'bg-blue-700',
      'bg-emerald-600',
      'bg-cyan-600',
      'bg-amber-600',
      'bg-violet-600',
      'bg-rose-600',
      'bg-slate-700',
      'bg-indigo-700'
    ];
    return colors[index % colors.length];
  };

  const getCourseIcon = (index) => {
    const icons = [GraduationCap, FileQuestion, ClipboardList, Trophy];
    return icons[index % icons.length];
  };

  return (
    <>
      <StudentNavbar />
      <div className="fixed inset-0 top-16 overflow-auto lms-page-bg">
        <div className="lms-container py-6 md:py-8 min-h-full">

          {/* Header Card */}
          <div className="relative mb-8 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 md:p-7 relative z-10 flex flex-col md:flex-row items-center gap-5">
              <div className="w-16 h-16 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                <LayoutDashboard size={30} className="text-blue-700" />
              </div>

              <div className="text-center md:text-left flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                  Student Dashboard
                </h1>
                <p className="text-slate-500 text-base md:text-lg">
                  Track courses and take exams
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={fetchCourses}
                  className="lms-btn-primary px-6 text-white flex items-center gap-2"
                >
                  <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
                  <span className="hidden md:inline">Refresh</span>
                </button>
              </div>
            </div>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="lms-card p-6 flex flex-col items-center justify-center">
              <div className="text-4xl font-black text-indigo-600 mb-1">{courses.length}</div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Total Courses</div>
            </div>
            <div className="lms-card p-6 flex flex-col items-center justify-center">
              <div className="text-4xl font-black text-emerald-500 mb-1">{courses.filter(c => c.hasExam).length}</div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Exams Available</div>
            </div>
            <div className="lms-card p-6 flex flex-col items-center justify-center">
              <div className="text-4xl font-black text-orange-500 mb-1">{courses.filter(c => !c.hasExam).length}</div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Upcoming Exams</div>
            </div>
          </div>

          {/* Courses Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-500 font-medium">Loading your courses...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 rounded-2xl p-8 border border-red-100 text-center max-w-2xl mx-auto">
              <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-red-700 mb-2">Something went wrong</h3>
              <p className="text-red-600 mb-6">{error}</p>
              <button
                onClick={fetchCourses}
                className="px-6 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : courses.length === 0 ? (
            <div className="lms-card p-12 text-center">
              <GraduationCap size={64} className="text-slate-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-700 mb-2">No Courses Found</h3>
              <p className="text-slate-500">You haven't been allocated to any courses yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {courses.map((course, index) => {
                const id = course.course_id ?? course.id;
                const name = course.course_name ?? course.name;
                const code = course.course_code ?? course.code;
                const available = !!course.hasExam;
                const CourseIcon = getCourseIcon(index);
                const gradientClass = getCourseColor(index);

                return (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={id ?? `${code}-${index}`}
                    className="group relative bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden border border-slate-200"
                  >
                    <div className={`absolute top-0 left-0 right-0 h-1 ${gradientClass}`} />

                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-12 h-12 rounded-lg ${gradientClass} flex items-center justify-center text-white shadow-sm`}>
                          <CourseIcon size={28} />
                        </div>
                        {available ? (
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
                            Exam Ready
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs font-semibold rounded-full border border-slate-200">
                            No Exam
                          </span>
                        )}
                      </div>

                      <div className="mb-6">
                        <h3 className="text-lg font-bold text-slate-800 leading-tight mb-1 line-clamp-2 min-h-[3rem]">
                          {name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          {code}
                        </p>
                      </div>

                      <button
                        onClick={() => available && navigate(`/student/exam/${id}`)}
                        disabled={!available}
                        className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-semibold transition-all duration-200 ${available
                            ? `${gradientClass} text-white shadow-sm hover:brightness-95`
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                          }`}
                      >
                        {available ? (
                          <>
                            <Play size={18} fill="currentColor" />
                            Start Exam
                          </>
                        ) : (
                          <>
                            <GraduationCap size={18} />
                            No Exam
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default StudentDashboard;
