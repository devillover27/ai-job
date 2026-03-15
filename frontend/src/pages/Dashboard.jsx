import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  FileText, 
  CheckCircle, 
  TrendingUp, 
  Bell, 
  Settings,
  Plus,
  Search,
  Users,
  Sparkles,
  ArrowRight,
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const user = useAuthStore(state => state.user);
  
  // State for dynamic data
  const [stats, setStats] = useState({ saved: 0, apps: 0, shortlisted: 0, score: 0 });
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch Applications Count
      const appRes = await api.get('/applications/my-applications');
      const apps = appRes.data;
      
      // Fetch ATS History to get latest score
      const atsRes = await api.get('/ats/history');
      const latestAts = atsRes.data[0];
      
      // Fetch Recommendations
      let recs = [];
      try {
        const recRes = await api.get('/recommendations');
        recs = recRes.data.slice(0, 3); // Get top 3
      } catch (e) {
        console.log("No embedding/recommendations yet or AI service down.");
      }
      
      setStats({
        apps: apps.length,
        shortlisted: apps.filter(a => a.status === 'SHORTLISTED' || a.status === 'HIRED').length,
        score: latestAts ? Math.round(latestAts.overallScore) : 0,
        saved: 0 // Placeholder until saved feature backend exists
      });
      
      setRecommendations(recs);
      
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-extrabold text-slate-900"
          >
            Welcome, {user?.fullName ? user.fullName.split(' ')[0] : 'User'} 👋
          </motion.h1>
          <p className="text-slate-500 mt-2 text-lg">
            {user?.role === 'SEEKER' 
              ? "Your AI-powered job search command center."
              : "Manage your postings and track top talent."}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-all shadow-sm">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-all shadow-sm">
            <Settings className="w-5 h-5" />
          </button>
          <Link to={user.role === 'SEEKER' ? '/ats-analyzer' : '#'} className="btn-primary flex items-center gap-2 py-3">
            <Plus className="w-5 h-5" />
            {user.role === 'SEEKER' ? 'Upload Resume' : 'Post New Job'}
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        {user.role === 'SEEKER' ? (
          <>
            <StatCard title="Saved Jobs" count={stats.saved} icon={<Search />} color="bg-blue-50 text-blue-600" />
            <StatCard title="Applications" count={stats.apps} icon={<CheckCircle />} color="bg-emerald-50 text-emerald-600" />
            <StatCard title="Shortlisted" count={stats.shortlisted} icon={<TrendingUp />} color="bg-purple-50 text-purple-600" />
            <StatCard title="Resume Score" count={stats.score} unit="%" icon={<FileText />} color="bg-amber-50 text-amber-600" />
          </>
        ) : (
          <>
            <StatCard title="Active Jobs" count="0" icon={<Briefcase />} color="bg-blue-50 text-blue-600" />
            <StatCard title="New Applicants" count="0" icon={<Users />} color="bg-emerald-50 text-emerald-600" />
            <StatCard title="Interviews" count="0" icon={<TrendingUp />} color="bg-purple-50 text-purple-600" />
            <StatCard title="Hired" count="0" icon={<CheckCircle />} color="bg-amber-50 text-amber-600" />
          </>
        )}
      </div>

      {/* Main Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6 border-b border-slate-50 pb-4">
              <h2 className="text-xl font-bold text-slate-900">
                Recommended for you
              </h2>
              <Link to="/jobs" className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="space-y-4">
              {loading ? (
                 <div className="text-center py-8 text-slate-400">Loading AI recommendations...</div>
              ) : recommendations.length === 0 ? (
                 <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 text-indigo-300" />
                    <p className="font-medium text-slate-600">No recommendations yet.</p>
                    <p className="text-sm mt-1">Upload a resume to get AI-powered job matches.</p>
                    <Link to="/ats-analyzer" className="inline-block mt-4 text-sm font-bold text-indigo-600 hover:underline">Go to ATS Scorer</Link>
                 </div>
              ) : (
                recommendations.map((rec, index) => (
                  <div key={rec.job?.id || index} className="group p-4 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all cursor-pointer flex justify-between items-center">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-bold">
                         {rec.job?.company?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{rec.job?.title}</h3>
                        <p className="text-sm text-slate-400">{rec.job?.company} • {rec.job?.isRemote ? 'Remote' : rec.job?.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full">
                        {Math.round(rec.matchScore * 100)}% Match
                      </span>
                      <button className="text-slate-400 group-hover:text-indigo-600 transition-colors">
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
            <Sparkles className="absolute -top-4 -right-4 w-24 h-24 opacity-20" />
            <h3 className="text-xl font-bold mb-2 relative z-10">AI Insights</h3>
            
            {stats.score === 0 ? (
               <p className="text-indigo-100 text-sm mb-6 relative z-10">
                 We notice you haven't uploaded a resume yet. Let AI analyze your profile.
               </p>
            ) : stats.score > 80 ? (
                <p className="text-indigo-100 text-sm mb-6 relative z-10">
                 Your resume score of {stats.score}% is excellent! You are highly competitive for current job matches.
               </p>
            ) : (
                <p className="text-indigo-100 text-sm mb-6 relative z-10">
                 Your resume score is {stats.score}%. Consider tailoring your keywords to the exact Job Description requirements.
               </p>
            )}
            
            <Link to="/ats-analyzer" className="block w-full text-center py-3 bg-white text-indigo-700 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors relative z-10">
              {stats.score === 0 ? 'Upload Resume' : 'Improve Score'}
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
             <h2 className="text-lg font-bold mb-4 text-slate-900 border-b border-slate-50 pb-3">Recent Activity</h2>
             <div className="space-y-4">
               {stats.apps > 0 ? (
                  <div className="flex gap-3">
                    <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500 shrink-0"></div>
                     <div>
                       <p className="text-sm font-medium text-slate-800">Application Submitted</p>
                       <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><Clock className="w-3 h-3"/> Recently applied to {stats.apps} role(s)</p>
                     </div>
                  </div>
               ) : (
                 <p className="text-sm text-slate-400 italic">No recent activity detected.</p>
               )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, count, unit = "", icon, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white rounded-3xl p-6 flex items-center justify-between shadow-sm border border-slate-100 transition-all hover:shadow-lg"
  >
    <div>
      <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">{title}</p>
      <div className="flex items-baseline gap-1 mt-1">
        <p className="text-3xl font-extrabold text-slate-900">{count}</p>
        <span className="text-sm font-bold text-slate-400">{unit}</span>
      </div>
    </div>
    <div className={`p-4 rounded-2xl ${color}`}>
      {React.cloneElement(icon, { size: 24 })}
    </div>
  </motion.div>
);
export default Dashboard;
