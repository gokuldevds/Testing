// src/pages/AdminStudentAlloted.jsx
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Users,
  Filter,
  Download,
  Mail,
  Phone,
  User,
  RefreshCw,
  LayoutDashboard
} from 'lucide-react';
import axios from 'axios';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AdminLayout from './AdminLayout';

const API_STUDENTS = 'http://localhost:3000/api/students';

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

export default function AdminStudentAlloted() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialBatch = searchParams.get('batchId') || '';

  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(initialBatch);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);

  const isMobile = useIsMobile();

  useEffect(() => {
    const loadBatches = async () => {
      try {
        const bres = await axios.get(`${API_STUDENTS}/batches/${courseId}`);
        setBatches(bres.data?.batches || []);
      } catch (e) {
        setBatches([]);
      }
    };
    loadBatches();
  }, [courseId]);

  useEffect(() => {
    const loadStudents = async () => {
      setLoading(true);
      try {
        if (selectedBatch) {
          const r = await axios.get(`${API_STUDENTS}/batch/${selectedBatch}`);
          setStudents(r.data?.students || []);
        } else {
          const r = await axios.get(`${API_STUDENTS}/by-course/${courseId}`);
          setStudents(r.data?.students || []);
        }
      } catch (e) {
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    loadStudents();
  }, [courseId, selectedBatch]);

  // Export functionality
  const exportStudents = () => {
    const headers = [['#', 'Name', 'Email', 'Phone', 'Batch']];
    const data = students.map((student, index) => [
      index + 1,
      student.name || '',
      student.email || '',
      student.phone || '',
      student.Batch?.name || 'All Batches'
    ]);

    const csvContent = [...headers, ...data]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students-course-${courseId}-${selectedBatch || 'all'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Function to get avatar color based on index
  const getAvatarColor = (index) => {
    const colors = [
      '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe',
      '#43e97b', '#fa709a', '#ffecd2', '#fcb69f', '#a8edea'
    ];
    return colors[index % colors.length];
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
                    Student Allocation
                  </h1>
                  <p className={`text-gray-600 ${isMobile ? 'text-base' : 'text-lg'}`}>
                    {selectedBatch ? 'Batch Student View' : 'All Course Students'} • Course #{courseId}
                  </p>
                </div>

                {/* Action Buttons - Desktop */}
                {!isMobile && (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={exportStudents}
                      disabled={loading || students.length === 0}
                      className="flex items-center gap-2 px-4 py-2 border border-white/50 bg-white/60 text-gray-700 rounded-lg font-semibold backdrop-blur-md hover:bg-white/80 hover:border-white/80 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                  <button
                    onClick={exportStudents}
                    disabled={loading || students.length === 0}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 border border-gray-300 bg-white/60 text-gray-700 rounded-lg text-sm font-semibold disabled:opacity-50"
                  >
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

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col">
            <div className="relative p-6 flex flex-col rounded-xl bg-gradient-to-br from-white to-gray-50 shadow-xl border border-white/50 overflow-visible min-h-[500px]">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-t-xl" />

              {/* Enhanced Top Controls */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Filter className="text-indigo-600" size={24} />
                  <h2 className="text-xl font-bold text-gray-800">Student Filter</h2>
                </div>

                <div className="flex gap-3 items-center">
                  {/* Batch Select Dropdown */}
                  <select
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(e.target.value)}
                    className="min-w-[280px] px-4 py-2 bg-white border-2 border-indigo-300 rounded-lg font-semibold text-gray-700 focus:outline-none focus:border-indigo-500 hover:border-indigo-400 transition-colors"
                  >
                    <option value="">All batches</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.name} - {b.code}
                      </option>
                    ))}
                  </select>

                  <span className="px-4 py-2 border-2 border-indigo-600 text-indigo-600 rounded-lg font-bold text-sm opacity-70">
                    Total: {loading ? '...' : students.length}
                  </span>
                </div>
              </div>

              {/* Content Area */}
              <div className="flex-1">
                {loading ? (
                  <div className="text-center py-12 flex flex-col items-center gap-6">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-500 border-t-transparent"></div>
                    <div>
                      <p className="text-xl font-bold text-gray-800 mb-2">Loading Students</p>
                      <p className="text-gray-600">Fetching student data from the server...</p>
                    </div>
                  </div>
                ) : students.length === 0 ? (
                  <div className="text-center py-12 flex flex-col items-center gap-6">
                    <Users className="w-24 h-24 text-gray-400 opacity-50" />
                    <div>
                      <p className="text-2xl font-bold text-gray-800 mb-2">No Students Found</p>
                      <p className="text-gray-600">
                        {selectedBatch
                          ? 'No students are allocated to this batch yet.'
                          : 'No students are allocated to this course yet.'
                        }
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                    <table className="min-w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-indigo-600">
                        <tr>
                          <th className="w-16 px-6 py-4 text-left text-sm font-black text-indigo-600">#</th>
                          <th className="px-6 py-4 text-left text-sm font-black text-indigo-600">Student Profile</th>
                          <th className="px-6 py-4 text-left text-sm font-black text-indigo-600">Contact Info</th>
                          <th className="px-6 py-4 text-left text-sm font-black text-indigo-600">Batch Info</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((s, i) => (
                          <tr
                            key={s.id || i}
                            className="hover:bg-indigo-50 transition-all border-b border-gray-100"
                          >
                            <td className="px-6 py-4 font-bold text-gray-600">{i + 1}</td>

                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold shadow-md"
                                  style={{ backgroundColor: getAvatarColor(i) }}
                                >
                                  {(s.name || 'S').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                </div>
                                <div>
                                  <p className="font-bold text-gray-800">{s.name || 'Unknown Student'}</p>
                                  <p className="text-xs text-gray-600 font-semibold">Student ID: {s.id || 'N/A'}</p>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2">
                                  <Mail size={16} className="text-indigo-600 opacity-70" />
                                  <span className="text-sm font-semibold">{s.email || 'No email'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Phone size={16} className="text-indigo-600 opacity-70" />
                                  <span className={`text-sm font-semibold ${s.phone ? 'text-gray-800' : 'text-gray-500'}`}>
                                    {s.phone || 'No phone'}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4">
                              {s.Batch ? (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-xs font-bold shadow-md">
                                  <User size={14} />
                                  {s.Batch.name} - {s.Batch.code}
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-3 py-1 border-2 border-gray-300 text-gray-600 rounded-full text-xs font-semibold">
                                  No Batch
                                </span>
                              )}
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

          {/* Footer */}
          <div className="text-center py-4 text-gray-500 text-sm h-10 flex-shrink-0 bg-white/80 backdrop-blur-sm border-t border-gray-100 mt-4">
            {/* Footer content if needed */}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}