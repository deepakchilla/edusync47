import React, { useState, useRef, useEffect, useCallback } from 'react';
import Profile, { getAvatarUrl } from './Profile';
import { authFetch } from '../config/api';
import logoNav from '../assets/logo-nav.png';
import {
  FolderGit2,
  Award,
  MessageSquare,
  Search,
  Upload,
  Download,
  ExternalLink,
  Send,
  FileText,
  UserCheck,
  Bell,
  ChevronDown,
  ChevronLeft,
  User,
  LogOut,
  Menu,
  FolderUp,
  Trash2,
  Eye,
  Lock,
  Globe,
  X,
  Loader2
} from 'lucide-react';

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (isoString) => {
  if (!isoString) return 'Recently';
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return isoString;
  }
};

export default function StudentDashboard({ user, onSaveProfile, onLogout }) {
  const [activeTab, setActiveTab] = useState('resources'); // 'resources' | 'student-resources' | 'certificates' | 'messages' | 'profile'
  const [selectedFaculty, setSelectedFaculty] = useState(1);
  const [messageInput, setMessageInput] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const profileDropdownRef = useRef(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Backend Resource Lists
  const [facultyResources, setFacultyResources] = useState([]);
  const [studentResources, setStudentResources] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionBanner, setActionBanner] = useState(null); // { type: 'success' | 'error', text: string }

  // Upload Modal State
  const [uploadModalType, setUploadModalType] = useState(null); // 'STUDENT' | 'CERTIFICATE' | null
  const [isUploading, setIsUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: 'Peer Notes',
    department: user?.department || 'Computer Science & Engineering',
    semester: '',
    subjectCode: '',
    visibility: 'PRIVATE',
    issuer: '',
    credentialId: '',
    file: null
  });

  const [student, setStudent] = useState({
    name: user?.name || 'Student',
    id: user?.studentId || user?.id || 'EDU-2026',
    department: user?.department || 'Computer Science & Engineering',
    year: user?.year || '3rd Year',
    email: user?.email || '',
    avatarUrl: getAvatarUrl(user?.profilePictureUrl)
  });

  useEffect(() => {
    if (user) {
      setStudent((prev) => ({
        ...prev,
        name: user.name || prev.name,
        id: user.studentId || user.id || prev.id,
        department: user.department || prev.department,
        year: user.year || prev.year,
        email: user.email || prev.email,
        avatarUrl: getAvatarUrl(user.profilePictureUrl)
      }));
    }
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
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

  // Fetch resources from backend based on active tab
  const fetchResourcesForTab = useCallback(async () => {
    if (activeTab === 'messages' || activeTab === 'profile') return;

    setIsLoading(true);
    try {
      if (activeTab === 'resources') {
        const params = new URLSearchParams({ sourceType: 'FACULTY' });
        if (searchQuery.trim()) params.append('search', searchQuery.trim());
        if (categoryFilter) params.append('category', categoryFilter);

        const res = await authFetch(`/api/resources?${params.toString()}`);
        if (!res.ok) throw new Error(await res.text());
        setFacultyResources(await res.json());
      } else if (activeTab === 'student-resources') {
        const params = new URLSearchParams({ sourceType: 'STUDENT' });
        if (searchQuery.trim()) params.append('search', searchQuery.trim());
        if (categoryFilter) params.append('category', categoryFilter);

        const res = await authFetch(`/api/resources?${params.toString()}`);
        if (!res.ok) throw new Error(await res.text());
        setStudentResources(await res.json());
      } else if (activeTab === 'certificates') {
        const res = await authFetch('/api/resources/mine?sourceType=CERTIFICATE');
        if (!res.ok) throw new Error(await res.text());
        setCertificates(await res.json());
      }
    } catch (err) {
      console.error('Failed to load resources:', err);
      showNotice('error', err.message || 'Could not load resources from server');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, searchQuery, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchResourcesForTab();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchResourcesForTab]);

  // Open Upload Modal
  const openUploadModal = (type) => {
    setUploadModalType(type);
    setUploadForm({
      title: '',
      description: '',
      category: type === 'CERTIFICATE' ? 'Certificate' : 'Peer Notes',
      department: user?.department || 'Computer Science & Engineering',
      semester: '',
      subjectCode: '',
      visibility: 'PRIVATE',
      issuer: '',
      credentialId: '',
      file: null
    });
  };

  // Submit File Upload to Backend
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) {
      showNotice('error', 'Please choose a file to upload.');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadForm.file);
      formData.append('title', uploadForm.title || uploadForm.file.name);
      formData.append('sourceType', uploadModalType);
      formData.append('category', uploadForm.category);
      if (uploadForm.description) formData.append('description', uploadForm.description);
      if (uploadForm.department) formData.append('department', uploadForm.department);
      if (uploadForm.semester) formData.append('semester', uploadForm.semester);
      if (uploadForm.subjectCode) formData.append('subjectCode', uploadForm.subjectCode);
      formData.append('visibility', 'PRIVATE');
      if (uploadForm.issuer) formData.append('issuer', uploadForm.issuer);
      if (uploadForm.credentialId) formData.append('credentialId', uploadForm.credentialId);

      const response = await authFetch('/api/resources', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errMsg = await response.text();
        throw new Error(errMsg || 'Upload failed');
      }

      setUploadModalType(null);
      showNotice(
        'success',
        uploadModalType === 'CERTIFICATE'
          ? 'Certificate saved to your Personal Vault (Private)!'
          : 'Resource saved to your Personal Vault (Private)!'
      );
      fetchResourcesForTab();
    } catch (err) {
      console.error('Upload error:', err);
      showNotice('error', err.message || 'Failed to upload file.');
    } finally {
      setIsUploading(false);
    }
  };

  // Authenticated File Download
  const handleDownload = async (resource) => {
    try {
      const response = await authFetch(`/api/resources/${resource.id}/download`);
      if (!response.ok) throw new Error(await response.text());

      const blob = await response.blob();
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

  // Authenticated In-Browser Preview
  const handlePreview = async (resource) => {
    try {
      const response = await authFetch(`/api/resources/${resource.id}/preview`);
      if (!response.ok) throw new Error(await response.text());

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      showNotice('error', err.message || 'Preview failed');
    }
  };

  // Delete Own Resource
  const handleDelete = async (resourceId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      const response = await authFetch(`/api/resources/${resourceId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error(await response.text());

      showNotice('success', 'Item deleted.');
      fetchResourcesForTab();
    } catch (err) {
      showNotice('error', err.message || 'Could not delete item');
    }
  };

  // Faculty Desk Mock State (kept clean for academic Q&A)
  const facultyMembers = [
    { id: 1, name: 'Dr. Alan Turing', designation: 'Head of Dept - CS', status: 'Online', avatar: 'AT' },
    { id: 2, name: 'Prof. Ada Lovelace', designation: 'Senior Professor - Web Technologies', status: 'Offline', avatar: 'AL' },
    { id: 3, name: 'Dr. Edgar Codd', designation: 'Associate Professor - Databases', status: 'Online', avatar: 'EC' }
  ];

  const [chatHistory, setChatHistory] = useState([
    { sender: 'faculty', text: 'Hello! Let me know if you need any assistance with the study materials.', time: '10:30 AM' },
    { sender: 'student', text: 'Thank you! I wanted to ask about the lab reference notes.', time: '10:32 AM' }
  ]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    setChatHistory([...chatHistory, { sender: 'student', text: messageInput, time: 'Just now' }]);
    setMessageInput('');
  };

  const filteredCertificates = certificates.filter((cert) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      cert.title?.toLowerCase().includes(q) ||
      cert.issuer?.toLowerCase().includes(q) ||
      cert.credentialId?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col w-screen h-screen bg-slate-100 text-slate-900 overflow-hidden font-sans">
      {/* ----------------- TOP NAVBAR ----------------- */}
      <header className="h-16 bg-white text-slate-900 border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20 shadow-xs">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Toggle Sidebar"
          >
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center">
            <img
              src={logoNav}
              alt="EduSync"
              className="h-9 md:h-11 w-auto object-contain mix-blend-multiply cursor-pointer"
            />
          </div>
        </div>

        {/* Center: Live Search Bar */}
        <div className="flex-1 max-w-xl mx-6 hidden md:block">
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 transition">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, subject code, uploader, or issuer..."
              className="bg-transparent text-xs text-slate-800 outline-none w-full placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Notifications & Profile Dropdown */}
        <div className="flex items-center gap-3">
          <button className="relative p-2 text-slate-500 hover:text-slate-900 transition rounded-lg hover:bg-slate-100">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sky-500 rounded-full"></span>
          </button>

          <div className="relative pl-2 border-l border-slate-200" ref={profileDropdownRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-100 transition focus:outline-none cursor-pointer"
            >
              <img
                src={getAvatarUrl(user?.profilePictureUrl) || student.avatarUrl}
                alt={user?.name || student.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-xs"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name || student.name}</p>
                <p className="text-[10px] text-slate-500">{user?.studentId || student.id}</p>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                  isProfileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-slate-800 rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    setActiveTab('profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-sky-600 transition cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>Profile Page</span>
                </button>

                <div className="my-1 border-t border-slate-100"></div>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (onLogout) onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ----------------- MAIN BODY ----------------- */}
      <div className="flex flex-1 overflow-hidden">
        {/* DARK SIDEBAR */}
        <aside
          className={`bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${
            isSidebarOpen ? 'w-60 border-slate-800' : 'w-0 border-transparent'
          }`}
        >
          <div className="p-4 w-60">
            <nav className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-1 whitespace-nowrap">
                Navigation
              </span>

              <button
                onClick={() => {
                  setCategoryFilter('');
                  setActiveTab('resources');
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'resources'
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FolderGit2 className="w-4 h-4 shrink-0" />
                <span>Faculty Resources</span>
              </button>

              <button
                onClick={() => {
                  setCategoryFilter('');
                  setActiveTab('student-resources');
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'student-resources'
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FolderUp className="w-4 h-4 shrink-0" />
                <span>Personal Vault (Private)</span>
              </button>

              <button
                onClick={() => {
                  setCategoryFilter('');
                  setActiveTab('certificates');
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'certificates'
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Award className="w-4 h-4 shrink-0" />
                <span>Certificate Vault</span>
              </button>

              <button
                onClick={() => setActiveTab('messages')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'messages'
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Faculty Desk</span>
              </button>

              <div className="my-2 border-t border-slate-800"></div>

              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>My Profile</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* WORKSPACE VIEWPORT */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          {/* Status Banner */}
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

          {/* TAB 1: FACULTY ACADEMIC RESOURCES */}
          {activeTab === 'resources' && (
            <div className="flex flex-col gap-5 max-w-6xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Faculty Academic Resources</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Access official department study guides, lecture notes, and lab manuals.
                  </p>
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 outline-none focus:border-sky-500"
                >
                  <option value="">All Categories</option>
                  <option value="Study Material">Study Material</option>
                  <option value="Lecture Notes">Lecture Notes</option>
                  <option value="Lab Resource">Lab Resource</option>
                  <option value="Reference Guide">Reference Guide</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Official Faculty Files</span>
                  <span className="text-xs font-medium text-slate-400">{facultyResources.length} Total Documents</span>
                </div>

                {isLoading ? (
                  <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                    <span>Loading faculty resources...</span>
                  </div>
                ) : facultyResources.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    No official faculty resources uploaded yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {facultyResources.map((res) => (
                      <div key={res.id} className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 transition">
                        <div className="flex items-center gap-4">
                          <div className="p-2.5 bg-sky-50 rounded-lg text-sky-600 border border-sky-100">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-semibold text-slate-900">{res.title}</h4>
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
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
                              <span>Size: {formatFileSize(res.fileSize)}</span>
                              <span>Shared by: {res.ownerName}</span>
                              <span>{formatDate(res.createdAt)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handlePreview(res)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                          <button
                            onClick={() => handleDownload(res)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PERSONAL VAULT (PRIVATE) */}
          {activeTab === 'student-resources' && (
            <div className="flex flex-col gap-5 max-w-6xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Personal Vault (Private)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Keep personal study notes, textbooks, and documents private to your account only.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openUploadModal('STUDENT')}
                    className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload File</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Personal Vault (Private)</span>
                  <span className="text-xs font-medium text-slate-400">{studentResources.length} Resources</span>
                </div>

                {isLoading ? (
                  <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                    <span>Loading your private vault...</span>
                  </div>
                ) : studentResources.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    No files found. Click <strong>Upload File</strong> to store a private document in your Personal Vault.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {studentResources.map((res) => {
                      const isOwner = user?.id && res.ownerId === user.id;

                      return (
                        <div key={res.id} className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 transition">
                          <div className="flex items-center gap-4">
                            <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600 border border-amber-100">
                              <Lock className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold text-slate-900">{res.title}</h4>
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-200">
                                  <Lock className="w-2.5 h-2.5" />
                                  Personal Vault (Private)
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                                <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium border border-indigo-100">
                                  {res.category}
                                </span>
                                <span>Size: {formatFileSize(res.fileSize)}</span>
                                <span>
                                  Uploaded by:{' '}
                                  <strong className="text-slate-600">
                                    {isOwner ? `${res.ownerName} (You)` : res.ownerName}
                                  </strong>
                                </span>
                                <span>{formatDate(res.createdAt)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handlePreview(res)}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Preview</span>
                            </button>
                            <button
                              onClick={() => handleDownload(res)}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md transition cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                            {isOwner && (
                              <button
                                onClick={() => handleDelete(res.id)}
                                title="Delete file"
                                className="p-1.5 text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-md transition cursor-pointer"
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

          {/* TAB 3: CERTIFICATE VAULT */}
          {activeTab === 'certificates' && (
            <div className="flex flex-col gap-5 max-w-6xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Certificate Vault</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Store and manage your personal certificates in your Personal Vault (Private).
                  </p>
                </div>

                <button
                  onClick={() => openUploadModal('CERTIFICATE')}
                  className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Certificate</span>
                </button>
              </div>

              {isLoading ? (
                <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500 bg-white rounded-xl border border-slate-200">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                  <span>Loading your certificates...</span>
                </div>
              ) : filteredCertificates.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">
                  No certificates uploaded yet. Click <strong>Upload Certificate</strong> to add your NPTEL, internship, or course credentials.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCertificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-slate-300 transition"
                    >
                      <div>
                        <div className="flex items-start justify-between mb-3">
                          <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600 border border-amber-100">
                            <Award className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200">
                            <Lock className="w-3 h-3" />
                            Personal Vault (Private)
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 mb-0.5">{cert.title}</h3>
                        <p className="text-xs text-slate-500 font-medium">{cert.issuer || 'Issuing Organization'}</p>
                        {cert.credentialId && (
                          <p className="text-[11px] text-slate-400 mt-1">ID: {cert.credentialId}</p>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                        <span>{formatDate(cert.createdAt)}</span>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handlePreview(cert)}
                            className="text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDelete(cert.id)}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                            title="Delete certificate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: FACULTY MESSAGES */}
          {activeTab === 'messages' && (
            <div className="flex flex-col gap-4 max-w-6xl mx-auto h-full">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Faculty Desk</h2>
                <p className="text-xs text-slate-500 mt-0.5">Direct 1-on-1 communication channel with department professors.</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex h-[520px] overflow-hidden">
                <div className="w-64 border-r border-slate-200 flex flex-col bg-white">
                  <div className="p-3 border-b border-slate-100 bg-slate-50">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Department Faculty</span>
                  </div>
                  <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
                    {facultyMembers.map((fac) => (
                      <button
                        key={fac.id}
                        onClick={() => setSelectedFaculty(fac.id)}
                        className={`w-full p-3 text-left flex items-center gap-3 transition cursor-pointer ${
                          selectedFaculty === fac.id ? 'bg-sky-50 border-l-4 border-sky-600' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-sky-400 font-bold flex items-center justify-center text-xs shrink-0">
                          {fac.avatar}
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="text-xs font-bold text-slate-900 truncate">{fac.name}</h4>
                          <p className="text-[10px] text-slate-500 truncate">{fac.designation}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-between bg-slate-50/50">
                  <div className="p-3.5 border-b border-slate-200 bg-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-slate-800">
                        {facultyMembers.find((f) => f.id === selectedFaculty)?.name}
                      </span>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-medium">
                      Available
                    </span>
                  </div>

                  <div className="p-4 flex flex-col gap-3 overflow-y-auto flex-1">
                    {chatHistory.map((msg, idx) => (
                      <div key={idx} className={`flex flex-col ${msg.sender === 'student' ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`max-w-md text-xs px-3.5 py-2.5 rounded-xl shadow-xs ${
                            msg.sender === 'student'
                              ? 'bg-sky-600 text-white rounded-br-none'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.time}</span>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type your academic query here..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 transition"
                    />
                    <button
                      type="submit"
                      className="bg-sky-600 hover:bg-sky-700 text-white p-2 rounded-lg transition shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE MANAGEMENT PAGE */}
          {activeTab === 'profile' && (
            <Profile
              user={user}
              onSaveProfile={(updatedStudent) => {
                setStudent({
                  name: updatedStudent.name,
                  id: updatedStudent.studentId || updatedStudent.id,
                  department: updatedStudent.department || 'Computer Science & Engineering',
                  year: updatedStudent.year,
                  email: updatedStudent.email,
                  avatarUrl: getAvatarUrl(updatedStudent.profilePictureUrl || updatedStudent.avatarUrl)
                });
                if (onSaveProfile) {
                  onSaveProfile(updatedStudent);
                }
              }}
            />
          )}
        </main>
      </div>

      {/* ----------------- UPLOAD MODAL ----------------- */}
      {uploadModalType && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {uploadModalType === 'CERTIFICATE'
                  ? 'Save Certificate to Personal Vault (Private)'
                  : 'Upload to Personal Vault (Private)'}
              </h3>
              <button
                onClick={() => setUploadModalType(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {uploadModalType === 'CERTIFICATE' ? 'Certificate Title' : 'Document Title'}
                </label>
                <input
                  type="text"
                  required
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  placeholder={
                    uploadModalType === 'CERTIFICATE'
                      ? 'e.g. NPTEL Cloud Computing Certification'
                      : 'e.g. Operating Systems Unit 3 Notes'
                  }
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              {uploadModalType === 'CERTIFICATE' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Issuing Organization</label>
                    <input
                      type="text"
                      required
                      value={uploadForm.issuer}
                      onChange={(e) => setUploadForm({ ...uploadForm, issuer: e.target.value })}
                      placeholder="e.g. NPTEL / AWS / Coursera"
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Credential ID</label>
                    <input
                      type="text"
                      value={uploadForm.credentialId}
                      onChange={(e) => setUploadForm({ ...uploadForm, credentialId: e.target.value })}
                      placeholder="Optional"
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                    <select
                      value={uploadForm.category}
                      onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500"
                    >
                      <option value="Peer Notes">Peer Notes</option>
                      <option value="Textbook">Textbook</option>
                      <option value="Exam Prep">Exam Prep</option>
                      <option value="Lab Resource">Lab Resource</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-800">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Personal Vault (Private) — visible only to your account</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Code</label>
                      <input
                        type="text"
                        value={uploadForm.subjectCode}
                        onChange={(e) => setUploadForm({ ...uploadForm, subjectCode: e.target.value })}
                        placeholder="e.g. CS402"
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                      <input
                        type="text"
                        value={uploadForm.semester}
                        onChange={(e) => setUploadForm({ ...uploadForm, semester: e.target.value })}
                        placeholder="e.g. 4-2"
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select File (PDF, DOCX, PPTX, Images)</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] || null })}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUploadModalType(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}