import React, { useEffect, useState } from 'react';
import {
  RefreshCw, Users, FileText, LayoutDashboard, Download, Filter, 
  ChevronRight, ArrowLeft 
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import FacultyNavbar from './FacultyNavbar';
import { motion, AnimatePresence } from 'framer-motion';

const API = 'http://localhost:3000/api';

const useIsMobile = () => {
  const [mobile, setMobile] = useState(window.innerWidth <= 600);
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth <= 600);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return mobile;
};

export default function FacultyViewSubmissions() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  useEffect(() => {
    fetchCourses();
    // eslint-disable-next-line
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/courses/faculty-courses`, {
        headers: { Authorization: `Bearer ${token}` }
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

      <div className="min-h-screen bg-slate-50 pt-20 pb-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto space-y-8">

          {/* Header Card */}
          <div className="bg-white rounded-3xl p-8 relative overflow-hidden shadow-xl border border-white/50">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-6">
                 <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
                    <LayoutDashboard className="text-white" size={40} />
                 </div>
                 <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Evaluate Submissions</h1>
                    <p className="text-slate-500 font-medium text-lg">Select a course to review student work and grades</p>
                 </div>
              </div>
              
              <div className="flex items-center gap-4">
                 <span className="hidden md:inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold border border-indigo-100">
                    <Users size={18} /> {courses.length} Courses
                 </span>
                 <button 
                  onClick={() => window.location.reload()} 
                  className="p-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
                >
                  <RefreshCw size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw className="animate-spin text-indigo-600 mb-4" size={48} />
              <p className="text-slate-500 font-bold text-lg">Loading courses...</p>
            </div>
          ) : courses.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
               <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <FileText className="text-slate-300" size={48} />
               </div>
               <h2 className="text-xl font-bold text-slate-600">No courses assigned</h2>
               <p className="text-slate-400 mt-2">You haven't been assigned to any courses yet.</p>
            </div>
          ) : (
            /* Course Cards Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               {courses.map((course) => (
                  <motion.div
                     key={course.id}
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     whileHover={{ y: -5, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
                     className="bg-white rounded-2xl border border-slate-200 overflow-hidden cursor-pointer group flex flex-col h-full shadow-sm transition-all"
                     onClick={() => navigate(`/faculty/evaluate/${course.id}`)}
                  >
                     <div className="h-2 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                     <div className="p-6 flex-1 flex flex-col">
                        <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                           <FileText size={28} />
                        </div>
                        
                        <h3 className="text-xl font-bold text-slate-800 mb-1 leading-tight group-hover:text-indigo-600 transition-colors">
                           {course.name}
                        </h3>
                        <p className="text-slate-400 font-mono text-sm mb-6 font-medium">
                           {course.course_code}
                        </p>
                        
                        <div className="mt-auto">
                           <div className="flex items-center justify-between text-slate-500 font-bold group-hover:text-indigo-600 transition-colors">
                              <span>View All</span>
                              <ChevronRight size={20} />
                           </div>
                        </div>
                     </div>
                  </motion.div>
               ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}