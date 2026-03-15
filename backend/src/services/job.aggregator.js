const prisma = require('../prismaClient');
const cron = require('node-cron');
const axios = require('axios');

const fetchRemotiveJobs = async () => {
  try {
    const res = await axios.get('https://remotive.com/api/remote-jobs?limit=50');
    const jobs = res.data.jobs || [];
    return jobs.map(j => ({
      externalId: `remotive-${j.id}`,
      source: 'remotive',
      title: j.title,
      company: j.company_name,
      location: j.candidate_required_location,
      isRemote: true,
      jobType: j.job_type,
      description: j.description?.replace(/<[^>]*>?/gm, '') || '', // strip HTML
      applyUrl: j.url,
      postedAt: new Date(j.publication_date)
    }));
  } catch (error) {
    console.error('Error fetching Remotive jobs:', error.message);
    return [];
  }
};

const upsertJobs = async (jobsList) => {
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    
    for (const jobData of jobsList) {
        try {
            const existing = await prisma.job.findUnique({
                where: { externalId: jobData.externalId }
            });

            if (!existing) {
                // Generate embedding first
                const textToEmbed = `${jobData.title} ${jobData.description}`;
                let embeddingJSON = null;
                try {
                const aiResponse = await axios.post(`${aiUrl}/generate-embedding`, { text: textToEmbed });
                embeddingJSON = JSON.stringify(aiResponse.data.embedding);
                } catch (e) {
                console.error('Failed to embed job from aggregator');
                }

                await prisma.job.create({
                    data: {
                        ...jobData,
                        embeddingVector: embeddingJSON
                    }
                });
            }
        } catch (err) {
            console.error('Failed to upsert job:', err.message);
        }
    }
};

cron.schedule('0 */6 * * *', async () => {
  console.log('Running job aggregation cron...');
  const sources = [fetchRemotiveJobs];
  const results = await Promise.allSettled(sources.map(fn => fn()));
  
  for (const result of results) {
    if (result.status === 'fulfilled') {
      await upsertJobs(result.value);
    }
  }
  console.log('Job aggregation complete.');
});

// Immediately trigger on startup in dev for testing purposes
// setTimeout(() => {
//   console.log("Triggering dev job aggregation...");
//   fetchRemotiveJobs().then(upsertJobs);
// }, 5000);
