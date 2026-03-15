import React, { useState } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Briefcase } from 'lucide-react';

const AtsScorer = () => {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a resume (PDF) to analyze.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    const formData = new FormData();
    formData.append('resume', file);
    if (jobDescription) {
      formData.append('jdText', jobDescription);
    }

    try {
      // First upload the resume
      const uploadRes = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const resume = uploadRes.data;
      const resumeId = resume.id;
      
      if (jobDescription) {
         // If JD is provided, run full ATS score
         const atsRes = await api.post('/ats/score', {
            resumeId: resumeId,
            jdText: jobDescription
         });
         setResult(atsRes.data);
      } else {
         // Just show successful upload and basic extraction if no JD
         setResult({
             overallScore: 0,
             message: "Resume successfully uploaded and parsed. Add a Job Description to get an ATS Match Score.",
             parsedSkills: resume.parsedSkills
         });
      }
    } catch (err) {
      console.error(err);
      setError("Failed to analyze resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">ATS Resume Scorer</h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">Upload your resume and paste a job description to see how well you match and get AI-powered optimization tips.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Upload Section */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <FileText className="text-indigo-600" /> 1. Upload Resume
          </h2>
          
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-indigo-400 hover:bg-indigo-50 transition-colors">
            <input 
              type="file" 
              id="resume-upload" 
              className="hidden" 
              accept="application/pdf"
              onChange={handleFileChange}
            />
            <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center">
              <Upload className="w-12 h-12 text-slate-300 mb-4" />
              <p className="font-bold text-slate-700 mb-2">Click to browse or drag and drop</p>
              <p className="text-sm text-slate-500 mb-4">Supports PDF only (Max 5MB)</p>
              {file && (
                <div className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-medium text-sm border border-emerald-100 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> {file.name}
                </div>
              )}
            </label>
          </div>
        </div>

        {/* JD Section */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Briefcase className="text-indigo-600" /> 2. Job Description (Optional)
          </h2>
          <textarea 
            className="w-full flex-1 min-h-[150px] p-4 bg-slate-50 border border-slate-200 rounded-2xl resize-none focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            placeholder="Paste the target job description here to get a customized match score and missing keyword analysis..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-center mb-12">
        <button 
          onClick={handleAnalyze} 
          disabled={loading || !file}
          className={`btn-primary !py-4 !px-12 text-lg flex items-center gap-3 ${(!file || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {loading ? (
            <><Loader2 className="w-6 h-6 animate-spin" /> Analyzing using AI...</>
          ) : (
            <><SparklesIcon /> Generate ATS Report</>
          )}
        </button>
      </div>
      
      {error && (
         <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center mb-8 border border-red-100 flex items-center justify-center gap-2">
            <AlertCircle /> {error}
         </div>
      )}

      {/* Results Section */}
      {result && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-indigo-50/50"
        >
          <div className="text-center mb-10 border-b border-slate-100 pb-10">
            <h2 className="text-2xl font-bold text-slate-800 mb-8">Analysis Results</h2>
            <div className="relative inline-block">
               <svg className="w-48 h-48 transform -rotate-90">
                 <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                 <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                         strokeDasharray={552} strokeDashoffset={552 - (552 * (result.overallScore || 0)) / 100}
                         className={`${result.overallScore > 75 ? 'text-emerald-500' : result.overallScore > 50 ? 'text-amber-500' : 'text-red-500'} transition-all duration-1000 ease-out`} />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-5xl font-extrabold text-slate-900">{result.overallScore || 0}%</span>
                 <span className="text-sm font-bold text-slate-400 mt-1 uppercase">Match Score</span>
               </div>
            </div>
            {result.message && <p className="mt-6 text-slate-600 font-medium">{result.message}</p>}
          </div>

          {(result.keywordScore !== undefined || result.skillScore !== undefined) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  Breakdown
                </h3>
                <div className="space-y-4">
                  <ScoreBar label="Keywords Match" score={result.keywordScore} />
                  <ScoreBar label="Skills Overlap" score={result.skillScore} />
                  <ScoreBar label="Experience Match" score={result.experienceScore} />
                  <ScoreBar label="Formatting" score={result.formatScore} />
                </div>
              </div>
              
              <div className="space-y-6">
                {result.missingKeywords && result.missingKeywords.length > 0 && (
                   <div>
                     <h3 className="text-lg font-bold text-red-600 mb-3 flex items-center gap-2">
                        Missing Keywords
                     </h3>
                     <div className="flex flex-wrap gap-2">
                        {result.missingKeywords.map(kw => (
                           <span key={kw} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-sm font-medium border border-red-100">
                             {kw}
                           </span>
                        ))}
                     </div>
                   </div>
                )}
                
                {result.parsedSkills && result.parsedSkills.length > 0 && (
                  <div>
                     <h3 className="text-lg font-bold text-emerald-600 mb-3 flex items-center gap-2">
                        Detected Skills
                     </h3>
                     <div className="flex flex-wrap gap-2">
                        {result.parsedSkills.map(sk => (
                           <span key={sk} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-100">
                             {sk}
                           </span>
                        ))}
                     </div>
                   </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

const ScoreBar = ({ label, score }) => (
  <div>
    <div className="flex justify-between text-sm font-bold mb-1">
      <span className="text-slate-700">{label}</span>
      <span className="text-slate-900">{score}%</span>
    </div>
    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
      <div 
        className={`h-full rounded-full ${score > 75 ? 'bg-emerald-500' : score > 50 ? 'bg-amber-500' : 'bg-red-500'}`}
        style={{ width: `${score}%` }}
      />
    </div>
  </div>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
);

export default AtsScorer;
