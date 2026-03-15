const prisma = require('../prismaClient');
const axios = require('axios');

exports.getRecommendations = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        // 1. Get user's primary resume vector
        const resume = await prisma.resume.findFirst({
            where: { userId, isPrimary: true }
        });

        if (!resume || !resume.embeddingVector) {
            return res.status(400).json({ error: 'No primary resume with embedding found' });
        }

        const resumeVector = JSON.parse(resume.embeddingVector);

        // 2. Fetch recent jobs with embeddings (limiting to 200 for performance)
        const jobs = await prisma.job.findMany({
            where: { embeddingVector: { not: null } },
            take: 200,
            orderBy: { postedAt: 'desc' }
        });

        if (jobs.length === 0) return res.json({ recommendations: [] });

        const jobVectors = jobs.map(j => ({
            id: j.id,
            vector: JSON.parse(j.embeddingVector)
        }));

        // 3. Call AI Service
        const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
        const aiResponse = await axios.post(`${aiUrl}/recommend`, {
            resumeVector,
            jobVectors
        });

        const recommendations = aiResponse.data.recommendations;

        // 4. Transform response with actual job data
        const enriched = recommendations.map(rec => {
            const jobData = jobs.find(j => j.id === rec.jobId);
            const { embeddingVector, ...rest } = jobData;
            return {
                matchScore: rec.score,
                job: rest
            };
        });

        res.json(enriched);
    } catch (err) {
        next(err);
    }
};
