import React, { useEffect, useMemo, useState } from 'react';
import { Search, UserPlus, RefreshCw, Edit, Trash2, X, Mail, Phone, Shield } from 'lucide-react';
import AdminLayout from './AdminLayout';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const API_BASE = 'http://localhost:3000/api/v1/users';

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  if (!isOpen) return null;
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 12 }}
          className={`relative w-full ${maxWidth} bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]`}
        >
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <button
              onClick={onClose}
              className="p-2 -mr-2 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
          <div className="p-6 overflow-y-auto">{children}</div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const ActionButton = ({ onClick, icon: Icon, label, variant = 'primary', disabled = false }) => {
  const variants = {
    primary: 'lms-btn-primary',
    secondary: 'lms-btn-secondary',
  };

  return (
    <button onClick={onClick} disabled={disabled} className={variants[variant]}>
      {Icon && <Icon size={18} />}
      {label}
    </button>
  );
};

const FacultyManagement = () => {
  const toast = useToast();
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [facultyForm, setFacultyForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [editingId, setEditingId] = useState(null);

  const fetchFaculties = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE}/faculties`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFaculties(res.data.faculties || []);
    } catch (error) {
      console.error('Failed to fetch faculties:', error);
      setFaculties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  const filteredFaculties = useMemo(() => {
    const term = searchQuery.toLowerCase();
    return faculties.filter((faculty) => {
      const name = String(faculty?.name || '').toLowerCase();
      const email = String(faculty?.email || '').toLowerCase();
      const phone = String(faculty?.phone || '').toLowerCase();
      return name.includes(term) || email.includes(term) || phone.includes(term);
    });
  }, [faculties, searchQuery]);

  const handleAddFaculty = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE}/add-faculty`, facultyForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOpenAdd(false);
      setFacultyForm({ name: '', email: '', phone: '', password: '' });
      fetchFaculties();
      toast.success('Faculty added successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add faculty');
    }
  };

  const openEditDialog = (faculty) => {
    setFacultyForm({
      name: faculty.name || '',
      email: faculty.email || '',
      phone: faculty.phone || '',
      password: '',
    });
    setEditingId(faculty.id);
    setOpenEdit(true);
  };

  const handleUpdateFaculty = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_BASE}/faculties/update/${editingId}`, facultyForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOpenEdit(false);
      setEditingId(null);
      fetchFaculties();
      toast.success('Faculty updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update faculty');
    }
  };

  const handleDeleteFaculty = async (facultyId) => {
    if (!window.confirm('Are you sure you want to delete this faculty member?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/faculties/delete/${facultyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchFaculties();
      toast.success('Faculty deleted successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete faculty');
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col h-full lms-page-bg">
        <div className="mb-6 bg-white border-b border-slate-200 px-6 py-6 shadow-sm">
          <div className="lms-container flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                <Shield size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Faculty Management</h1>
                <p className="text-slate-500">Manage faculty members and permissions</p>
              </div>
            </div>
            <ActionButton icon={UserPlus} label="Add Faculty" variant="primary" onClick={() => setOpenAdd(true)} />
          </div>
        </div>

        <div className="flex-1 overflow-auto pb-8">
          <div className="lms-container space-y-6">
            <div className="lms-card p-5">
              <div className="relative max-w-lg">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Search faculty by name, email, or phone"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="lms-input pl-11"
                />
              </div>
            </div>

            <div className="lms-card overflow-hidden min-h-[400px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <RefreshCw className="animate-spin text-blue-700 mb-3" size={32} />
                  <p className="text-slate-500">Loading faculty list...</p>
                </div>
              ) : filteredFaculties.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <h3 className="text-lg font-semibold text-slate-700 mb-1">No faculty found</h3>
                  <p className="text-slate-500">Try adjusting your search query.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Faculty</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredFaculties.map((faculty) => (
                        <tr key={faculty.id} className="hover:bg-slate-50/70 transition-colors group">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-blue-700 text-white flex items-center justify-center text-sm font-semibold">
                                {faculty.name ? faculty.name.charAt(0).toUpperCase() : 'F'}
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-slate-900">{faculty.name}</div>
                                <div className="text-xs text-slate-500">ID: {faculty.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2 text-sm text-slate-700">
                                <Mail size={14} className="text-slate-400" />
                                {faculty.email}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <Phone size={14} className="text-slate-400" />
                                {faculty.phone || 'No phone number'}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Active
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => openEditDialog(faculty)}
                                className="p-2 text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                                title="Edit faculty"
                              >
                                <Edit size={17} />
                              </button>
                              <button
                                onClick={() => handleDeleteFaculty(faculty.id)}
                                className="p-2 text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                title="Delete faculty"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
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
      </div>

      <Modal isOpen={openAdd} onClose={() => setOpenAdd(false)} title="Add Faculty Member">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            handleAddFaculty();
          }}
        >
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
            <input type="text" required className="lms-input" value={facultyForm.name} onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
            <input type="email" required className="lms-input" value={facultyForm.email} onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
            <input type="text" className="lms-input" value={facultyForm.phone} onChange={(e) => setFacultyForm({ ...facultyForm, phone: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
            <input type="password" required autoComplete="new-password" className="lms-input" value={facultyForm.password} onChange={(e) => setFacultyForm({ ...facultyForm, password: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="lms-btn-secondary">Cancel</button>
            <button type="submit" disabled={!facultyForm.name || !facultyForm.email || !facultyForm.password} className="lms-btn-primary">Add Faculty</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={openEdit} onClose={() => setOpenEdit(false)} title="Edit Faculty Member">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            handleUpdateFaculty();
          }}
        >
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
            <input type="text" required className="lms-input" value={facultyForm.name} onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
            <input type="email" required className="lms-input" value={facultyForm.email} onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
            <input type="text" className="lms-input" value={facultyForm.phone} onChange={(e) => setFacultyForm({ ...facultyForm, phone: e.target.value })} />
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-sm text-amber-800">
            Leave password blank to keep the current password.
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">New Password (Optional)</label>
            <input type="password" autoComplete="new-password" className="lms-input" value={facultyForm.password} onChange={(e) => setFacultyForm({ ...facultyForm, password: e.target.value })} placeholder="********" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpenEdit(false)} className="lms-btn-secondary">Cancel</button>
            <button type="submit" className="lms-btn-primary">Save Changes</button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};

export default FacultyManagement;
