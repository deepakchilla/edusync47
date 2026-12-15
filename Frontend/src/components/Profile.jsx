import React, { useState, useEffect } from 'react';
import { Camera, Save } from 'lucide-react';
import { apiUrl } from '../config/api';

export const getAvatarUrl = (url) => {
  if (!url) return "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("blob:")) return url;
  return apiUrl(url);
};

export default function Profile({ user, onSaveProfile }) {
  console.log("Profile user prop:", user);
  const defaultStudent = {
    name: "Alex Johnson",
    id: "EDU-2026-894",
    department: "Computer Science & Engineering",
    year: "3rd Year",
    email: "alex.johnson@edusync.edu",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
  };

  const currentStudent = user
  ? {
      name: user.name || defaultStudent.name,
      id: user.studentId || user.id || defaultStudent.id,
      department: "Computer Science & Engineering",
      year: user.year || defaultStudent.year,
      email: user.email || defaultStudent.email,
      avatarUrl: getAvatarUrl(user.profilePictureUrl)
    }
  : defaultStudent;

  // Profile Edit Form State
  const [profileForm, setProfileForm] = useState({ ...currentStudent });
  const [isSavedNotice, setIsSavedNotice] = useState(false);
  const [profilePicture, setProfilePicture] = useState(null);

  // Sync profile form when user prop changes
  useEffect(() => {
    setProfileForm({ ...currentStudent });
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();

    let updatedUserData = user ? { ...user } : null;

    // 1. Upload profile picture file if selected
    if (profilePicture && user && user.id) {
      const formData = new FormData();
      formData.append("file", profilePicture);

      try {
        const response = await fetch(
          apiUrl(`/api/users/${user.id}/profile-picture`),
          {
            method: "POST",
            body: formData
          }
        );

        if (!response.ok) {
          throw new Error("Failed to upload profile picture");
        }

        const data = await response.json();
        updatedUserData = data;
        setProfilePicture(null);
        console.log("Profile picture uploaded successfully:", data);
      } catch (error) {
        console.error("Profile picture upload error:", error);
      }
    }

    // 2. Update user profile fields (name, studentId, year, email) in backend
    if (user && user.id) {
      try {
        const payload = {
          ...updatedUserData,
          name: profileForm.name,
          studentId: profileForm.id,
          year: profileForm.year,
          email: profileForm.email,
        };

        const response = await fetch(apiUrl(`/api/users`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const savedUser = await response.json();
          updatedUserData = savedUser;
        }
      } catch (err) {
        console.error("Failed to save profile text updates:", err);
      }
    }

    if (onSaveProfile && updatedUserData) {
      onSaveProfile(updatedUserData);
    } else if (onSaveProfile) {
      onSaveProfile(profileForm);
    }

    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl mx-auto w-full">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Account & Profile Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">Manage your personal details, student identification, and profile picture.</p>
      </div>

      {isSavedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium px-4 py-3 rounded-xl flex items-center justify-between shadow-xs">
          <span>Profile updated successfully!</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-6 bg-slate-50/50">
          <div className="relative group">
            <img 
              src={profilePicture ? URL.createObjectURL(profilePicture) : getAvatarUrl(user?.profilePictureUrl || profileForm.avatarUrl)} 
              alt={profileForm.name} 
              className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-md"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProfilePicture(e.target.files[0])}
              className="hidden"
              id="profilePictureInput"
            />

            <label
              htmlFor="profilePictureInput"
              className="absolute bottom-0 right-0 bg-sky-600 hover:bg-sky-700 text-white p-1.5 rounded-full shadow-sm transition cursor-pointer"
              title="Change Profile Picture"
            >
              <Camera className="w-3.5 h-3.5" />
            </label>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900">{profileForm.name}</h3>
            <p className="text-xs text-slate-500">{profileForm.id} • {profileForm.department}</p>
            <span className="inline-block mt-2 text-[10px] bg-sky-50 text-sky-700 px-2.5 py-0.5 rounded-full font-semibold border border-sky-200">
              Active Student
            </span>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input 
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white transition"
                required
              />
            </div>

            {/* Student ID */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student ID / Roll No.</label>
              <input 
                type="text"
                value={profileForm.id}
                onChange={(e) => setProfileForm({ ...profileForm, id: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white transition"
                required
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <input 
                type="text"
                value={profileForm.department}
                onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white transition"
                required
              />
            </div>

            {/* Year of Study */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
              <select 
                value={profileForm.year}
                onChange={(e) => setProfileForm({ ...profileForm, year: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white transition"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input 
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white transition"
                required
              />
            </div>

            {/* Avatar URL */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Avatar Image URL</label>
              <input 
                type="text"
                value={profileForm.avatarUrl}
                onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-sky-500 focus:bg-white transition"
                required
              />
            </div>

          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button 
              type="button"
              onClick={() => setProfileForm({ ...currentStudent })}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
            >
              Reset Changes
            </button>

            <button 
              type="submit"
              className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
