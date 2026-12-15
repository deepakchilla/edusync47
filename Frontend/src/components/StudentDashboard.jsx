import React, { useState, useRef, useEffect } from 'react';
import Profile, { getAvatarUrl } from './Profile';
import { 
  GraduationCap, 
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
  ShieldCheck,
  Bell,
  ChevronDown,
  ChevronLeft,
  User,
  LogOut,
  Menu,
  FolderUp,
  Share2,
  Save,
  Edit3,
  Camera
} from 'lucide-react';

export default function StudentDashboard({ user, onSaveProfile, onLogout }) {
  const [activeTab, setActiveTab] = useState('resources'); // 'resources' | 'student-resources' | 'certificates' | 'messages' | 'profile'
  const [selectedFaculty, setSelectedFaculty] = useState(1);
  const [messageInput, setMessageInput] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const profileDropdownRef = useRef(null);

  // Editable Student Profile State
  const [student, setStudent] = useState({
    name: user?.name || "Alex Johnson",
    id: user?.studentId || user?.id || "EDU-2026-894",
    department: "Computer Science & Engineering",
    year: user?.year || "3rd Year",
    email: user?.email || "alex.johnson@edusync.edu",
    avatarUrl: getAvatarUrl(user?.profilePictureUrl)
  });

  // Sync state when user prop changes
  useEffect(() => {
    if (user) {
      setStudent(prev => ({
        ...prev,
        name: user.name || prev.name,
        id: user.studentId || user.id || prev.id,
        year: user.year || prev.year,
        email: user.email || prev.email,
        avatarUrl: getAvatarUrl(user.profilePictureUrl)
      }));
    }
  }, [user]);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Mock Data: Faculty Resources
  const resources = [
    { id: 1, name: "Advanced Data Structures Lecture Notes", category: "Study Material", size: "4.2 MB", uploadedBy: "Dr. Turing", date: "Aug 18, 2026" },
    { id: 2, name: "System Design Blueprint & Diagrams", category: "Reference Guide", size: "12.8 MB", uploadedBy: "Prof. Lovelace", date: "Aug 15, 2026" },
    { id: 3, name: "Database Schema Optimization Manual", category: "Lab Resource", size: "2.1 MB", uploadedBy: "Dr. Codd", date: "Aug 10, 2026" },
  ];

  // Mock Data: Student-Uploaded Resources
  const [studentResources, setStudentResources] = useState([
    { id: 101, name: "OS Concepts 10th Edition Textbook PDF", category: "Textbook", size: "28.4 MB", sharedBy: "Alex Johnson (You)", date: "Aug 22, 2026", downloads: 14 },
    { id: 102, name: "Computer Networks Handwritten Revision Notes", category: "Peer Notes", size: "8.1 MB", sharedBy: "Rohan Gupta", date: "Aug 20, 2026", downloads: 32 },
    { id: 103, name: "Algorithms Mid-Term Solved Question Papers", category: "Exam Prep", size: "3.5 MB", sharedBy: "Priya Sharma", date: "Aug 12, 2026", downloads: 45 },
  ]);

  const certificates = [
    { id: 1, title: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", issuedDate: "July 2026", status: "Verified", credentialId: "AWS-908234" },
    { id: 2, title: "Full-Stack Web Development Mastery", issuer: "EduSync Academy", issuedDate: "May 2026", status: "Verified", credentialId: "EDU-66102" },
    { id: 3, title: "National Cyber Security Workshop", issuer: "IEEE Student Branch", issuedDate: "Jan 2026", status: "Pending Verification", credentialId: "IEEE-1092" },
  ];

  const facultyMembers = [
    { id: 1, name: "Dr. Alan Turing", designation: "Head of Dept - CS", status: "Online", avatar: "AT" },
    { id: 2, name: "Prof. Ada Lovelace", designation: "Senior Professor - Web Technologies", status: "Offline", avatar: "AL" },
    { id: 3, name: "Dr. Edgar Codd", designation: "Associate Professor - Databases", status: "Online", avatar: "EC" },
  ];

  const [chatHistory, setChatHistory] = useState([
    { sender: "faculty", text: "Hello Alex! Let me know if you need any assistance with the study materials.", time: "10:30 AM" },
    { sender: "student", text: "Thank you Dr. Turing! I wanted to inquire about the reference architecture document.", time: "10:32 AM" },
  ]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    setChatHistory([
      ...chatHistory,
      { sender: "student", text: messageInput, time: "Just now" }
    ]);
    setMessageInput('');
  };

  const handleStudentFileUpload = () => {
    const fileName = prompt("Enter Resource / Textbook Name:");
    if (!fileName) return;

    const newResource = {
      id: Date.now(),
      name: fileName,
      category: "Shared PDF",
      size: "5.0 MB",
      sharedBy: `${user.name} (You)`,
      date: "Just now",
      downloads: 0
    };

    setStudentResources([newResource, ...studentResources]);
  };

  // Handle Profile Update Submission
  const handleProfileSave = (e) => {
    e.preventDefault();
    setStudent({ ...profileForm });
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  return (
    <div className="flex flex-col w-screen h-screen bg-slate-100 text-slate-900 overflow-hidden font-sans">
      
      {/* ----------------- TOP NAVBAR ----------------- */}
      <header className="h-16 bg-white text-slate-900 border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20 shadow-xs">
        
        {/* Left: Hamburger Toggle & Brand Identity */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            aria-label="Toggle Sidebar"
          >
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="bg-sky-500/10 p-2 rounded-lg text-sky-600 border border-sky-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">EduSync</h1>
              <span className="text-[10px] text-slate-500 font-medium">Resource & Verification Hub</span>
            </div>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-xl mx-6 hidden md:block">
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 transition">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text" 
              placeholder="Search resources, certificates, or faculty..." 
              className="bg-transparent text-xs text-slate-800 outline-none w-full placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Right: Notifications & Profile Dropdown */}
        <div className="flex items-center gap-3">
          <button className="relative p-2 text-slate-500 hover:text-slate-900 transition rounded-lg hover:bg-slate-100">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sky-500 rounded-full"></span>
          </button>

          {/* Profile Picture with Dropdown */}
          <div className="relative pl-2 border-l border-slate-200" ref={profileDropdownRef}>
            <button 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-100 transition focus:outline-none"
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
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu (Settings Removed) */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-slate-800 rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
                <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
                  <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                  <p className="text-[10px] text-slate-500">{user.studentId}</p>
                </div>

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
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition"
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
        
        {/* DARK BLUE SIDEBAR */}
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
                onClick={() => setActiveTab('resources')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'resources' 
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FolderGit2 className="w-4 h-4 shrink-0" />
                <span>Faculty Resources</span>
              </button>

              <button 
                onClick={() => setActiveTab('student-resources')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'student-resources' 
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FolderUp className="w-4 h-4 shrink-0" />
                <span>Student Hub (Shared)</span>
              </button>

              <button 
                onClick={() => setActiveTab('certificates')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'messages' 
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-xs' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Faculty Desk</span>
              </button>

              <div className="my-2 border-t border-slate-800"></div>

              {/* PROFILE NAVIGATION BUTTON */}
              <button 
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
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
          
          {/* TAB 1: FACULTY ACADEMIC RESOURCES */}
          {activeTab === 'resources' && (
            <div className="flex flex-col gap-5 max-w-6xl mx-auto">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Faculty Academic Resources</h2>
                <p className="text-xs text-slate-500 mt-0.5">Access official department study guides, reference material, and lab manuals.</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Official Faculty Files</span>
                  <span className="text-xs font-medium text-slate-400">{resources.length} Total Documents</span>
                </div>

                <div className="divide-y divide-slate-100">
                  {resources.map((res) => (
                    <div key={res.id} className="p-4 flex items-center justify-between hover:bg-slate-50/80 transition">
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-sky-50 rounded-lg text-sky-600 border border-sky-100">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900">{res.name}</h4>
                          <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">{res.category}</span>
                            <span>Size: {res.size}</span>
                            <span>Shared by: {res.uploadedBy}</span>
                            <span>{res.date}</span>
                          </div>
                        </div>
                      </div>

                      <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md transition">
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: STUDENT SHARED RESOURCES */}
          {activeTab === 'student-resources' && (
            <div className="flex flex-col gap-5 max-w-6xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Student Resource Hub</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Share peer notes, reference textbooks, exam prep PDFs, and friend uploads.</p>
                </div>

                <button 
                  onClick={handleStudentFileUpload}
                  className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Resource</span>
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Peer & Shared Files</span>
                  <span className="text-xs font-medium text-slate-400">{studentResources.length} Shared Resources</span>
                </div>

                <div className="divide-y divide-slate-100">
                  {studentResources.map((res) => (
                    <div key={res.id} className="p-4 flex items-center justify-between hover:bg-slate-50/80 transition">
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                          <Share2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900">{res.name}</h4>
                          <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                            <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium border border-indigo-100">{res.category}</span>
                            <span>Size: {res.size}</span>
                            <span>Uploaded by: <strong className="text-slate-600">{res.sharedBy}</strong></span>
                            <span>{res.date}</span>
                          </div>
                        </div>
                      </div>

                      <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition">
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CERTIFICATE VAULT */}
          {activeTab === 'certificates' && (
            <div className="flex flex-col gap-5 max-w-6xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Certificate Vault</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Upload and showcase certified credentials for faculty verification.</p>
                </div>
                
                <button className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-sm transition">
                  <Upload className="w-4 h-4" />
                  <span>Upload Certificate</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {certificates.map((cert) => (
                  <div key={cert.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-slate-300 transition">
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600 border border-amber-100">
                          <Award className="w-5 h-5" />
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          cert.status === 'Verified' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          <ShieldCheck className="w-3 h-3" />
                          {cert.status}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 mb-0.5">{cert.title}</h3>
                      <p className="text-xs text-slate-500 font-medium">{cert.issuer}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                      <span>Issued: {cert.issuedDate}</span>
                      <button className="text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1">
                        <span>View Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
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
                        className={`w-full p-3 text-left flex items-center gap-3 transition ${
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
                        {facultyMembers.find(f => f.id === selectedFaculty)?.name}
                      </span>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-medium">
                      Available
                    </span>
                  </div>

                  <div className="p-4 flex flex-col gap-3 overflow-y-auto flex-1">
                    {chatHistory.map((msg, idx) => (
                      <div 
                        key={idx} 
                        className={`flex flex-col ${msg.sender === 'student' ? 'items-end' : 'items-start'}`}
                      >
                        <div className={`max-w-md text-xs px-3.5 py-2.5 rounded-xl shadow-xs ${
                          msg.sender === 'student' 
                            ? 'bg-sky-600 text-white rounded-br-none' 
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                        }`}>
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
                      className="bg-sky-600 hover:bg-sky-700 text-white p-2 rounded-lg transition shrink-0"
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
                  department: "Computer Science & Engineering",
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
    </div>
  );
}