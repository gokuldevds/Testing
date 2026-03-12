// src/pages/AdminAllotedFaculties.jsx
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  User,
  Users,
  Mail,
  Phone,
  LayoutDashboard,
  Download,
  RefreshCw,
  Filter
} from 'lucide-react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from './AdminLayout';

const API_BASE = 'http://localhost:3000/api';

// Color palette for avatars
const COLORS = [
  '#667eea', '#764ba2', '#f093fb', '#f5576c',
  '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
  '#fa709a', '#fee140', '#a8edea', '#fed6e3'
];

// Helper hook for mobile detection
const useIsMobile = () => {
  const [mobile, setMobile] = useState(window.innerWidth <= 768);
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return mobile;
};

export default function AdminAllotedFaculties() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [faculties, setFaculties] = useState([]);
  const [courseInfo, setCourseInfo] = useState(null);

  const isMobile = useIsMobile();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [facultiesRes, courseRes] = await Promise.all([
          axios.get(`${API_BASE}/courses/${courseId}/faculties`),
          axios.get(`${API_BASE}/courses/${courseId}`)
        ]);

        const facs = facultiesRes.data?.faculties ?? facultiesRes.data ?? [];
        setFaculties(Array.isArray(facs) ? facs : []);
        setCourseInfo(courseRes.data);
      } catch (e) {
        setFaculties([]);
        setCourseInfo(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [courseId]);

  const getInitials = (name) => {
    return name ? name.charAt(0).toUpperCase() : 'F';
  };

  const getAvatarColor = (index) => {
    return COLORS[index % COLORS.length];
  };

  return (
    <AdminLayout>
      {/* Fullscreen fixed container */}
      <div className="fixed inset-0 overflow-y-auto pt-16 bg-gradient-to-br from-indigo-500 to-purple-600">
        <div className={`h-full overflow-auto bg-gradient-to-br from-white/95 to-gray-50/98 backdrop-blur-xl ${isMobile ? 'p-2' : 'p-8'}`}>

          {/* Header Card */}
          <div className="relative rounded-xl bg-white/90 backdrop-blur-lg border border-white/30 shadow-xl overflow-hidden mb-6">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

            <div className={`relative z-10 ${isMobile ? 'p-3' : 'p-6'}`}>
              <div className="flex flex-col md:flex-row items-center gap-4">
                {/* Avatar */}
                <div className={`${isMobile ? 'w-16 h-16' : 'w-20 h-20'} bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg border-4 border-white/30`}>
                  <Users className={`${isMobile ? 'w-8 h-8' : 'w-10 h-10'} text-white`} />
                </div>

                {/* Title Section */}
                <div className="flex-1 text-center md:text-left">
                  <h1 className="text-3xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-600 mb-1">
                    Faculty Allocation
                  </h1>
                  <p className={`text-gray-600 ${isMobile ? 'text-base' : 'text-lg'} flex items-center justify-center md:justify-start gap-2 flex-wrap`}>
                    {courseInfo?.name ? `Managing faculty for ${courseInfo.name}` : 'Manage course faculty allocations'}
                    {courseInfo?.course_code && (
                      <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-xs font-bold">
                        {courseInfo.course_code}
                      </span>
                    )}
                  </p>
                </div>

                {/* Action Buttons - Desktop */}
                {!isMobile && (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => alert('Export not implemented')}
                      className="flex items-center gap-2 px-4 py-2 border border-white/50 bg-white/60 text-gray-700 rounded-lg font-semibold backdrop-blur-md hover:bg-white/80 hover:border-white/80 hover:-translate-y-0.5 transition-all"
                    >
                      <Download size={20} />
                      Export
                    </button>
                    <button
                      onClick={() => window.location.reload()}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                    >
                      <RefreshCw size={20} />
                      Refresh
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Action Buttons */}
              {isMobile && (
                <div className="flex gap-2 mt-4">
                  <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 border border-gray-300 bg-white/60 text-gray-700 rounded-lg text-sm font-semibold">
                    <Filter size={16} />
                    Filters
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 border border-gray-300 bg-white/60 text-gray-700 rounded-lg text-sm font-semibold">
                    <Download size={16} />
                    Export
                  </button>
                  <button
                    onClick={() => window.location.reload()}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-sm font-semibold shadow-md"
                  >
                    <RefreshCw size={16} />
                    Refresh
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Card */}
          <div className="flex flex-col rounded-xl bg-white/95 backdrop-blur-xl border border-white/30 shadow-2xl overflow-hidden mb-9 min-h-[400px]">
            {/* Table Header */}
            <div className="p-6 pb-4 border-b border-gray-200 bg-white/60">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <User className="text-indigo-600" size={24} />
                Allocated Teaching Staff
              </h2>
              <p className="text-gray-600 font-medium mt-1">
                {faculties.length === 0 ? 'No faculty members allocated' : `Managing ${faculties.length} faculty member${faculties.length !== 1 ? 's' : ''}`}
              </p>
            </div>

            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
                <p className="text-gray-600 text-lg font-semibold">Loading Faculty Data...</p>
              </div>
            ) : faculties.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-6 p-12">
                <div className="p-8 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 border border-indigo-200">
                  <User className="w-16 h-16 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-700">No Faculty Allocated</h3>
                <p className="text-gray-600 text-center max-w-md">
                  This course doesn't have any faculty members assigned yet. Click "Assign Faculty" to start allocating teaching staff.
                </p>
                <button
                  onClick={() => navigate(`/admin/course/${courseId}/manage-faculty`)}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                >
                  Assign Faculty
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-auto">
                <table className="min-w-full">
                  <thead className="sticky top-0 bg-gradient-to-r from-white/90 to-gray-50/90 backdrop-blur-sm">
                    <tr>
                      <th className="w-20 px-6 py-4 text-left text-sm font-black text-gray-700 border-b-2 border-gray-200">#</th>
                      <th className="px-6 py-4 text-left text-sm font-black text-gray-700 border-b-2 border-gray-200">Faculty Member</th>
                      <th className="px-6 py-4 text-left text-sm font-black text-gray-700 border-b-2 border-gray-200">Contact Information</th>
                      <th className="px-6 py-4 text-left text-sm font-black text-gray-700 border-b-2 border-gray-200">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {faculties.map((f, idx) => (
                      <tr
                        key={f.id || idx}
                        className="hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 hover:translate-x-1 transition-all"
                      >
                        <td className="px-6 py-4 text-base font-bold text-gray-600">{idx + 1}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md"
                              style={{
                                background: `linear-gradient(135deg, ${getAvatarColor(idx)}, ${getAvatarColor(idx + 1)})`,
                                boxShadow: `0 4px 12px ${getAvatarColor(idx)}66`
                              }}
                            >
                              {getInitials(f.name)}
                            </div>
                            <div>
                              <p className="font-bold text-gray-800">{f.name || 'Unnamed Faculty'}</p>
                              <p className="text-sm text-gray-600 font-semibold flex items-center gap-1">
                                {f.department || f.dept || 'No department specified'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <Mail size={16} className="text-indigo-600" />
                              <span className="text-gray-700 font-semibold text-sm">{f.email || 'No email provided'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone size={16} className="text-emerald-500" />
                              <span className="text-gray-700 font-semibold text-sm">{f.phone || 'No phone provided'}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border-2 ${f.is_active !== false
                              ? 'bg-gradient-to-r from-emerald-100 to-teal-100 border-emerald-300 text-emerald-800'
                              : 'bg-gray-100 border-gray-300 text-gray-600'
                              }`}
                          >
                            {f.is_active !== false ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}