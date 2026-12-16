import React, { useState, useEffect, useCallback, useRef } from 'react';
import Profile, { getAvatarUrl } from './Profile';
import { authFetch } from '../config/api';
import logoNav from '../assets/logo-nav.png';
import {
  FolderGit2,
  Search,
  Upload,
  Download,
  Eye,
  Trash2,
  FileText,
  Globe,
  User,
  LogOut,
  ChevronDown,
  ChevronLeft,
  Menu,
  X,
  Loader2
} from 'lucide-react';

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function FacultyDashboard({ user, onSaveProfile, onLogout }) {
  const [activeTab, setActiveTab] = useState('official'); // 'official' | 'profile'
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [officialResources, setOfficialResources] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionBanner, setActionBanner] = useState(null);

  // Publish Modal State
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [publishForm, setPublishForm] = useState({
    title: '',
    description: '',
    category: 'Study Material',
    department: user?.department || 'Computer Science & Engineering',
    semester: '',
    subjectCode: '',
    visibility: 'GLOBAL',
    file: null
  });

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showNotice = (type, text) => {
    setActionBanner({ type, text });
    setTimeout(() => setActionBanner(null), 3500);
  };

  const fetchTabData = useCallback(async () => {
    if (activeTab === 'profile') return;
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ sourceType: 'FACULTY' });
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      const res = await authFetch(`/api/resources?${params.toString()}`);
      if (!res.ok) throw new Error(await res.text());
      setOfficialResources(await res.json());
    } catch (err) {
      showNotice('error', err.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(fetchTabData, 200);
    return () => clearTimeout(timer);
  }, [fetchTabData]);

  const handlePublishSubmit = async (e) => {
    e.preventDefault();
    if (!publishForm.file) {
      showNotice('error', 'Please select a document to publish.');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', publishForm.file);
      formData.append('title', publishForm.title || publishForm.file.name);
      formData.append('sourceType', 'FACULTY');
      formData.append('category', publishForm.category);
      formData.append('visibility', 'GLOBAL');
      if (publishForm.description) formData.append('description', publishForm.description);
      if (publishForm.department) formData.append('department', publishForm.department);
      if (publishForm.semester) formData.append('semester', publishForm.semester);
      if (publishForm.subjectCode) formData.append('subjectCode', publishForm.subjectCode);

      const res = await authFetch('/api/resources', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) throw new Error(await res.text());

      setShowPublishModal(false);
      setPublishForm({
        title: '',
        description: '',
        category: 'Study Material',
        department: user?.department || 'Computer Science & Engineering',
        semester: '',
        subjectCode: '',
        visibility: 'GLOBAL',
        file: null
      });
      showNotice('success', 'Official academic resource published globally!');
      fetchTabData();
    } catch (err) {
      showNotice('error', err.message || 'Publish failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handlePreview = async (resource) => {
    try {
      const res = await authFetch(`/api/resources/${resource.id}/preview`);
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      showNotice('error', err.message || 'Preview failed');
    }
  };

  const handleDownload = async (resource) => {
    try {
      const res = await authFetch(`/api/resources/${resource.id}/download`);
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = resource.originalFileName || `${resource.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showNotice('error', err.message || 'Download failed');
    }
  };

  const handleDelete = async (resourceId) => {
    if (!window.confirm('Delete this resource permanently?')) return;
    try {
      const res = await authFetch(`/api/resources/${resourceId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(await res.text());
      showNotice('success', 'Resource deleted.');
      fetchTabData();
    } catch (err) {
      showNotice('error', err.message || 'Delete failed');
    }
  };

  return (
    <div className="flex flex-col w-screen h-screen bg-slate-100 text-slate-900 overflow-hidden font-sans">
      {/* TOP NAVBAR */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20 shadow-xs">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
          >
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2.5">
            <img
              src={logoNav}
              alt="EduSync"
              className="h-9 md:h-11 w-auto object-contain mix-blend-multiply cursor-pointer"
            />
            <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded">
              FACULTY
            </span>
          </div>
        </div>

        <div className="flex-1 max-w-xl mx-6 hidden md:block">
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 focus-within:border-indigo-500 transition">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resources by title, subject code, or uploader..."
              className="bg-transparent text-xs text-slate-800 outline-none w-full placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="relative pl-2 border-l border-slate-200" ref={profileDropdownRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <img
              src={getAvatarUrl(user?.profilePictureUrl)}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover border border-slate-200"
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name || 'Faculty'}</p>
              <p className="text-[10px] text-slate-500">{user?.department || 'Faculty Member'}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  setActiveTab('profile');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>Profile Settings</span>
              </button>
              <div className="my-1 border-t border-slate-100"></div>
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  if (onLogout) onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* BODY */}
      <div className="flex flex-1 overflow-hidden">
        <aside
          className={`bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 transition-all duration-300 overflow-hidden ${
            isSidebarOpen ? 'w-60' : 'w-0 border-transparent'
          }`}
        >
          <div className="p-4 w-60">
            <nav className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-1">
                Faculty Workspace
              </span>

              <button
                onClick={() => setActiveTab('official')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'official'
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FolderGit2 className="w-4 h-4 shrink-0" />
                <span>Official Materials</span>
              </button>

              <div className="my-2 border-t border-slate-800"></div>

              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>My Profile</span>
              </button>
            </nav>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          {actionBanner && (
            <div
              className={`max-w-6xl mx-auto mb-4 px-4 py-3 rounded-xl text-xs font-medium border flex items-center justify-between ${
                actionBanner.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              <span>{actionBanner.text}</span>
              <button onClick={() => setActionBanner(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* TAB 1: PUBLISH & MANAGE OFFICIAL RESOURCES */}
          {activeTab === 'official' && (
            <div className="flex flex-col gap-5 max-w-6xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Official Department Materials</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Publish syllabus guides, lecture notes, and lab manuals for students.
                  </p>
                </div>

                <button
                  onClick={() => setShowPublishModal(true)}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Publish Material</span>
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Published Repository</span>
                  <span className="text-xs font-medium text-slate-400">{officialResources.length} Documents</span>
                </div>

                {isLoading ? (
                  <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                    <span>Loading resources...</span>
                  </div>
                ) : officialResources.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    No official materials published yet. Click <strong>Publish Material</strong> to upload your first file.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {officialResources.map((res) => {
                      const isOwner = user?.id && res.ownerId === user.id;
                      return (
                        <div key={res.id} className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 transition">
                          <div className="flex items-center gap-4">
                            <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold text-slate-900">{res.title}</h4>
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  <Globe className="w-2.5 h-2.5" />
                                  Faculty Global
                                </span>
                                {res.subjectCode && (
                                  <span className="text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
                                    {res.subjectCode}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">{res.category}</span>
                                {res.semester && <span>Sem: {res.semester}</span>}
                                <span>{formatFileSize(res.fileSize)}</span>
                                <span>Downloads: {res.downloadCount || 0}</span>
                                <span>By: {res.ownerName}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handlePreview(res)}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Preview</span>
                            </button>
                            <button
                              onClick={() => handleDownload(res)}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md transition cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                            {isOwner && (
                              <button
                                onClick={() => handleDelete(res.id)}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PROFILE */}
          {activeTab === 'profile' && <Profile user={user} onSaveProfile={onSaveProfile} />}
        </main>
      </div>

      {/* PUBLISH MODAL */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Publish Official Academic Material</h3>
              <button onClick={() => setShowPublishModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublishSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Material Title</label>
                <input
                  type="text"
                  required
                  value={publishForm.title}
                  onChange={(e) => setPublishForm({ ...publishForm, title: e.target.value })}
                  placeholder="e.g. CS401 Deep Learning Complete Lecture Slides"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={publishForm.category}
                    onChange={(e) => setPublishForm({ ...publishForm, category: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
                  >
                    <option value="Study Material">Study Material</option>
                    <option value="Lecture Notes">Lecture Notes</option>
                    <option value="Lab Resource">Lab Resource</option>
                    <option value="Reference Guide">Reference Guide</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Code</label>
                  <input
                    type="text"
                    value={publishForm.subjectCode}
                    onChange={(e) => setPublishForm({ ...publishForm, subjectCode: e.target.value })}
                    placeholder="e.g. CS401"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={publishForm.department}
                    onChange={(e) => setPublishForm({ ...publishForm, department: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                  <input
                    type="text"
                    value={publishForm.semester}
                    onChange={(e) => setPublishForm({ ...publishForm, semester: e.target.value })}
                    placeholder="e.g. 4-2"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] font-medium text-indigo-700">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>Visibility: <strong>Faculty Global</strong> (accessible to all students)</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Document File</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setPublishForm({ ...publishForm, file: e.target.files[0] || null })}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{isUploading ? 'Publishing...' : 'Publish'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}