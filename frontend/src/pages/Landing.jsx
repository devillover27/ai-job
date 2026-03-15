import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Briefcase, Zap, Shield, Sparkles, ArrowRight } from 'lucide-react';

const Landing = () => {
  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 md:pt-32 md:pb-48">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-300 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-300 rounded-full blur-[120px]" />
        </div>

        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 text-sm font-bold mb-6 border border-indigo-100">
              <Sparkles className="w-4 h-4" /> Powered by AI
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-8 leading-[1.1]">
              Find your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">perfect role</span> <br className="hidden md:block" /> with AI precision.
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              We analyze your resume using advanced neural networks to find matches that 
              actually fit your skills. No more generic search results.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary flex items-center justify-center gap-2 group">
                Get Started Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="btn-secondary">
                View Job Listings
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white border-y border-slate-100">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureCard 
              icon={<Zap className="w-8 h-8 text-amber-500" />}
              title="Instant Matching"
              description="Get matched with jobs tailored to your skills in milliseconds using our custom embedding engine."
            />
            <FeatureCard 
              icon={<Shield className="w-8 h-8 text-emerald-500" />}
              title="ATS Optimization"
              description="Bypass the filters. Our AI predicts how well your resume will score with corporate ATS systems."
            />
            <FeatureCard 
              icon={<Sparkles className="w-8 h-8 text-indigo-500" />}
              title="Smart Suggestions"
              description="Not quite a match? We tell you exactly which skills to highlight to land your dream job."
            />
          </div>
        </div>
      </section>

      {/* Social Proof / Stats */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-slate-800 mb-16">Trusted by developers worldwide</h2>
          <div className="flex flex-wrap justify-center items-center gap-12 grayscale opacity-60">
            {/* Realistically these would be SVG logos */}
            <span className="text-2xl font-bold">Google</span>
            <span className="text-2xl font-bold">Meta</span>
            <span className="text-2xl font-bold">Amazon</span>
            <span className="text-2xl font-bold">Stripe</span>
            <span className="text-2xl font-bold">Airbnb</span>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="p-8 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all"
  >
    <div className="mb-6">{icon}</div>
    <h3 className="text-xl font-bold text-slate-800 mb-4">{title}</h3>
    <p className="text-slate-600 leading-relaxed">{description}</p>
  </motion.div>
);

export default Landing;
