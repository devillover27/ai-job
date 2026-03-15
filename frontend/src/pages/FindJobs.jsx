import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { Search, MapPin, Building2, ExternalLink, Briefcase, DollarSign, Clock } from 'lucide-react';

const FindJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs');
      setJobs(res.data.jobs || []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          job.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation = locationFilter ? job.location?.toLowerCase().includes(locationFilter.toLowerCase()) : true;
    return matchesSearch && matchesLocation;
  });

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-10">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Find Jobs</h1>
        <p className="text-lg text-slate-500">Discover your next career opportunity.</p>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-8 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by job title, company, or keywords..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="w-full md:w-64 relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Location..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
          />
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading jobs...</div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-white rounded-3xl border border-slate-100">
            No jobs found matching your criteria.
          </div>
        ) : (
          filteredJobs.map((job, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={job.id} 
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row justify-between gap-6 group"
            >
              <div className="flex gap-4">
                <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl flex-shrink-0">
                  {job.company.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-slate-500">
                    <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4" /> {job.company}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {job.isRemote ? 'Remote' : job.location || 'Location Not Specified'}</span>
                    <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {job.jobType || 'Full-time'}</span>
                    {job.salaryMin && job.salaryMax && (
                       <span className="flex items-center gap-1.5"><DollarSign className="w-4 h-4" /> {job.salaryMin} - {job.salaryMax} {job.salaryCurrency}</span>
                    )}
                     <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {new Date(job.postedAt || job.fetchedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col justify-center shrink-0">
                 {job.applyUrl ? (
                   <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2.5 !px-5 flex items-center gap-2 justify-center">
                      Apply <ExternalLink className="w-4 h-4" />
                   </a>
                 ) : (
                   <button className="btn-primary !py-2.5 !px-5 flex items-center gap-2 justify-center">
                     Quick Apply
                   </button>
                 )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default FindJobs;
