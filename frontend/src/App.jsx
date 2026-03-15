import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Landing from './pages/Landing';
import FindJobs from './pages/FindJobs';
import AtsScorer from './pages/AtsScorer';
import Profile from './pages/Profile';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, LayoutDashboard, Search, FileText } from 'lucide-react';

const Navbar = () => {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  return (
    <nav className="sticky top-0 z-50 glass-card mx-4 my-4 px-6 py-4 rounded-2xl flex justify-between items-center max-w-7xl lg:mx-auto">
      <Link to="/" className="flex items-center gap-2 group">
        <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:rotate-6 transition-transform">
          <Search className="w-6 h-6" />
        </div>
        <span className="font-display font-extrabold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
          AI Job Matcher
        </span>
      </Link>

      <div className="hidden md:flex items-center gap-8">
        <Link to="/" className="nav-link">Home</Link>
        {user && (
          <>
            <Link to="/jobs" className="nav-link">Find Jobs</Link>
            <Link to="/ats-analyzer" className="nav-link">ATS Scorer</Link>
          </>
        )}
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="hidden sm:flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors font-semibold">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
            <button 
              onClick={() => logout()}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <Link to="/profile" className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border-2 border-white shadow-sm hover:scale-105 transition-transform" title="My Profile">
              {user.fullName?.[0]}
            </Link>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link to="/login" className="px-5 py-2.5 text-slate-600 hover:text-slate-900 font-semibold transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary !py-2.5 !px-5 !rounded-xl text-sm">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

const ProtectedRoute = ({ children }) => {
  const token = useAuthStore(state => state.token);
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <div className="min-h-screen bg-[#fcfdff]">
      <Navbar />
      <main>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/jobs" 
              element={
                <ProtectedRoute>
                  <FindJobs />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/ats-analyzer" 
              element={
                <ProtectedRoute>
                  <AtsScorer />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </AnimatePresence>
      </main>
      
      <footer className="py-12 border-t border-slate-100 bg-white">
        <div className="container mx-auto px-6 flex flex-col md:row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <Search className="w-5 h-5" />
            <span className="font-display font-bold">AI Job Matcher</span>
          </div>
          <p className="text-slate-400 text-sm">© 2024 AI Job Matcher. Built for the future of recruitment.</p>
          <div className="flex gap-6 text-slate-400 text-sm">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
