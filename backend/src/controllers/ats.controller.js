const prisma = require('../prismaClient');
const axios = require('axios');
const fs = require('fs');
const pdf = require('pdf-parse');

exports.score = async (req, res, next) => {
  try {
    const { resumeId, jdText, jobId } = req.body;
    const userId = req.user.userId;

    const resume = await prisma.resume.findFirst({
        where: { id: resumeId, userId }
    });

    if (!resume) {
        return res.status(404).json({ error: 'Resume not found' });
    }

    // Read resume text
    const dataBuffer = fs.readFileSync(resume.filePath);
    const pdfData = await pdf(dataBuffer);
    const resumeText = pdfData.text;

    // Call AI
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const aiResponse = await axios.post(`${aiUrl}/ats-score`, {
        resumeText,
        jdText
    });

    const aiData = aiResponse.data;

    // Save ATS Result
    const atsResult = await prisma.atsResult.create({
        data: {
            userId,
            resumeId,
            jobId: jobId || null,
            jdText,
            overallScore: aiData.overallScore,
            keywordScore: aiData.keywordScore,
            skillScore: aiData.skillScore,
            experienceScore: aiData.experienceScore,
            formatScore: aiData.formatScore,
            missingKeywords: aiData.missingKeywords || [],
            suggestions: aiData.suggestions || []
        }
    });

    res.json(atsResult);
  } catch (err) {
      if (err.response && err.response.status >= 500) {
          return res.status(503).json({ error: 'AI Service Error' });
      }
      next(err);
  }
};

exports.history = async (req, res, next) => {
    try {
        const results = await prisma.atsResult.findMany({
            where: { userId: req.user.userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(results);
    } catch (err) {
        next(err);
    }
};
