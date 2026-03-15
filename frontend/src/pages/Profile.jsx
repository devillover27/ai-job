import React, { useState, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { User, MapPin, Briefcase, Mail, Github, Linkedin, ExternalLink, Edit3, Check, Loader2 } from 'lucide-react';

const Profile = () => {
  const user = useAuthStore(state => state.user);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    headline: '',
    summary: '',
    location: '',
    experienceYears: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/profile');
      setProfile(res.data);
      if (res.data.seekerProfile) {
        setFormData({
          headline: res.data.seekerProfile.headline || '',
          summary: res.data.seekerProfile.summary || '',
          location: res.data.seekerProfile.location || '',
          experienceYears: res.data.seekerProfile.experienceYears || '',
          linkedinUrl: res.data.seekerProfile.linkedinUrl || '',
          githubUrl: res.data.seekerProfile.githubUrl || '',
          portfolioUrl: res.data.seekerProfile.portfolioUrl || ''
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaveLoading(true);
      await api.put('/profile', {
        ...formData,
        experienceYears: formData.experienceYears ? parseInt(formData.experienceYears) : null
      });
      await fetchProfile();
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-slate-400">Loading Profile...</div>;
  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10">
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
        
        {/* Cover / Header */}
        <div className="h-48 bg-gradient-to-r from-indigo-500 to-purple-600 relative">
           <div className="absolute -bottom-16 left-10 w-32 h-32 bg-white rounded-full p-2 shadow-lg">
              <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center text-4xl font-extrabold text-slate-400 overflow-hidden">
                {profile.avatarUrl ? (
                   <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : profile.fullName[0]}
              </div>
           </div>
           
           <button 
             onClick={() => editing ? handleSave() : setEditing(true)}
             className="absolute top-6 right-6 bg-white/20 hover:bg-white/30 text-white backdrop-blur-md px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all"
             disabled={saveLoading}
           >
             {saveLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? <><Check className="w-4 h-4"/> Save Profile</> : <><Edit3 className="w-4 h-4"/> Edit Profile</>}
           </button>
        </div>

        {/* Profile Content */}
        <div className="pt-20 px-10 pb-10">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900">{profile.fullName}</h1>
            {editing ? (
               <input 
                 className="mt-2 w-full text-lg p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                 placeholder="Professional Headline (e.g. Senior Software Engineer)"
                 value={formData.headline}
                 onChange={e => setFormData({...formData, headline: e.target.value})}
               />
            ) : (
               <p className="text-lg text-slate-500 mt-1">{profile.seekerProfile?.headline || "Add a professional headline"}</p>
            )}
            
            <div className="flex flex-wrap gap-4 mt-4 text-sm font-medium text-slate-600">
               <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg"><Mail className="w-4 h-4"/> {profile.email}</span>
               
               {editing ? (
                 <div className="flex items-center gap-2 w-full sm:w-auto">
                    <MapPin className="text-slate-400 w-5 h-5"/>
                    <input 
                      className="p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm w-full sm:w-48" 
                      placeholder="Location"
                      value={formData.location}
                      onChange={e => setFormData({...formData, location: e.target.value})}
                    />
                 </div>
               ) : (
                 <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg"><MapPin className="w-4 h-4"/> {profile.seekerProfile?.location || "No location set"}</span>
               )}
               
               {editing ? (
                 <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Briefcase className="text-slate-400 w-5 h-5"/>
                    <input 
                      type="number"
                      className="p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm w-full sm:w-32" 
                      placeholder="Years Exp"
                      value={formData.experienceYears}
                      onChange={e => setFormData({...formData, experienceYears: e.target.value})}
                    />
                 </div>
               ) : (
                 <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg"><Briefcase className="w-4 h-4"/> {profile.seekerProfile?.experienceYears ? `${profile.seekerProfile.experienceYears} Years Exp` : "Experience not set"}</span>
               )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
             <div className="md:col-span-2 space-y-8">
                <section>
                   <h3 className="text-lg font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">About Me</h3>
                   {editing ? (
                     <textarea 
                       className="w-full min-h-[150px] p-4 bg-slate-50 border border-slate-200 rounded-xl resize-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all leading-relaxed"
                       placeholder="Write a brief summary about your background and goals..."
                       value={formData.summary}
                       onChange={e => setFormData({...formData, summary: e.target.value})}
                     />
                   ) : (
                     <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                       {profile.seekerProfile?.summary || "No summary provided. Enhance your profile to stand out to employers!"}
                     </p>
                   )}
                </section>
                
                <section>
                   <h3 className="text-lg font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">Key Skills</h3>
                   <div className="flex flex-wrap gap-2">
                     {profile.seekerProfile?.skills?.length > 0 ? (
                        profile.seekerProfile.skills.map(sk => (
                          <span key={sk} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold border border-indigo-100">
                            {sk}
                          </span>
                        ))
                     ) : (
                        <span className="text-sm text-slate-400 italic">Skills are automatically extracted when you upload your resume.</span>
                     )}
                   </div>
                </section>
             </div>
             
             <div className="space-y-6">
                <section className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <h3 className="font-bold text-slate-900 mb-4">External Links</h3>
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-600 shadow-sm"><Linkedin className="w-5 h-5"/></div>
                        {editing ? (
                          <input className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-sm w-full outline-none focus:ring-2 focus:ring-indigo-500" placeholder="LinkedIn URL" value={formData.linkedinUrl} onChange={e=>setFormData({...formData, linkedinUrl: e.target.value})}/>
                        ) : profile.seekerProfile?.linkedinUrl ? (
                          <a href={profile.seekerProfile.linkedinUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-600 hover:underline overflow-hidden text-ellipsis whitespace-nowrap">LinkedIn Profile</a>
                        ) : <span className="text-sm text-slate-400">Not provided</span>}
                     </div>
                     
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-600 shadow-sm"><Github className="w-5 h-5"/></div>
                        {editing ? (
                          <input className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-sm w-full outline-none focus:ring-2 focus:ring-indigo-500" placeholder="GitHub URL" value={formData.githubUrl} onChange={e=>setFormData({...formData, githubUrl: e.target.value})}/>
                        ) : profile.seekerProfile?.githubUrl ? (
                          <a href={profile.seekerProfile.githubUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-600 hover:underline overflow-hidden text-ellipsis whitespace-nowrap">GitHub Profile</a>
                        ) : <span className="text-sm text-slate-400">Not provided</span>}
                     </div>

                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-600 shadow-sm"><ExternalLink className="w-5 h-5"/></div>
                        {editing ? (
                          <input className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-sm w-full outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Portfolio URL" value={formData.portfolioUrl} onChange={e=>setFormData({...formData, portfolioUrl: e.target.value})}/>
                        ) : profile.seekerProfile?.portfolioUrl ? (
                          <a href={profile.seekerProfile.portfolioUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-600 hover:underline overflow-hidden text-ellipsis whitespace-nowrap">Portfolio Website</a>
                        ) : <span className="text-sm text-slate-400">Not provided</span>}
                     </div>
                  </div>
                </section>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
