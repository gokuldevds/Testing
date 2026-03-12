import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, BookOpen, Code, FileText, Activity,
  Eye, RefreshCw, Filter, Download, ArrowRight
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import FacultyNavbar from './FacultyNavbar';

const API = 'http://localhost:3000/api';

export default function FacultyViewCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/courses/faculty-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(res.data.courses || []);
    } catch (err) {
      console.error(err);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FacultyNavbar />
      <div className="min-h-screen bg-slate-50 pt-20 px-4 md:px-8 pb-12">
        <div className="max-w-7xl mx-auto space-y-8">

          {/* Header Card */}
          <div className="relative rounded-3xl bg-white shadow-xl border border-white/50 overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            <div className="p-8 flex flex-col md:flex-row items-center gap-8 relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-white shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
                <LayoutDashboard size={40} />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Course Exams</h1>
                <p className="text-slate-500 font-medium text-lg">Manage and monitor your assigned courses and exams</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => window.location.reload()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all shadow-md"
                >
                  <RefreshCw size={20} />
                  <span className="hidden md:inline">Refresh</span>
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
              <RefreshCw className="animate-spin text-indigo-600 mb-4" size={48} />
              <p className="text-slate-500 font-bold text-lg">Loading your courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100 text-center px-4">
              <BookOpen className="text-slate-300 mb-6" size={80} />
              <h3 className="text-2xl font-bold text-slate-700 mb-2">No Courses Assigned</h3>
              <p className="text-slate-500 max-w-md">
                You haven't been assigned to any courses yet. Contact an administrator if you believe this is a mistake.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Course Name</th>
                      <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Code</th>
                      <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                      <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {courses.map((course) => (
                      <tr key={course.id} className="hover:bg-indigo-50/30 transition-colors group">
                        <td className="p-6">
                          <div className="font-bold text-slate-800 text-lg">{course.name}</div>
                        </td>
                        <td className="p-6">
                          <div className="flex items-center gap-2 text-slate-600 font-mono text-sm bg-slate-100 px-2 py-1 rounded w-fit">
                            <Code size={14} className="text-indigo-500" />
                            {course.course_code || 'N/A'}
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="flex items-start gap-2 max-w-sm">
                            <FileText size={16} className="text-slate-400 mt-1 shrink-0" />
                            <p className="text-slate-600 text-sm line-clamp-2">
                              {course.description || 'No description provided.'}
                            </p>
                          </div>
                        </td>
                        <td className="p-6">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Activity size={12} />
                            Active
                          </span>
                        </td>
                        <td className="p-6 text-center">
                          <button
                            onClick={() => navigate(`/faculty/view-courses/${course.id}`)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 font-bold rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm hover:shadow-md active:scale-95"
                          >
                            Manage Exams <ArrowRight size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
};