const prisma = require('../prismaClient');
const axios = require('axios');

exports.getJobs = async (req, res, next) => {
  try {
    const { q, location, remote, type, limit=20, page=1 } = req.query;
    
    // Build where clause
    const where = {};
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { company: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } }
      ];
    }
    if (location) where.location = { contains: location, mode: 'insensitive' };
    if (remote === 'true') where.isRemote = true;
    if (type) where.jobType = type;

    const skip = (page - 1) * limit;

    const jobs = await prisma.job.findMany({
      where,
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { postedAt: 'desc' },
      select: {
        id: true, title: true, company: true, location: true, isRemote: true,
        jobType: true, salaryMin: true, salaryMax: true, salaryCurrency: true,
        postedAt: true, source: true
      }
    });

    const total = await prisma.job.count({ where });

    res.json({ jobs, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

exports.getJob = async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id }
    });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    
    // exclude vector
    const { embeddingVector, ...rest } = job;
    res.json(rest);
  } catch (err) {
    next(err);
  }
};

exports.createJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'EMPLOYER') {
      return res.status(403).json({ error: 'Only employers can post jobs' });
    }

    const jobData = { ...req.body, source: 'manual' };
    
    // Generate embedding
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    try {
      const textToEmbed = `${jobData.title} ${jobData.description}`;
      const aiResponse = await axios.post(`${aiUrl}/generate-embedding`, { text: textToEmbed });
      jobData.embeddingVector = JSON.stringify(aiResponse.data.embedding);
    } catch (e) {
      console.error('Failed to generate embedding for job');
    }

    const job = await prisma.job.create({
      data: jobData
    });

    const { embeddingVector, ...rest } = job;
    res.json(rest);
  } catch (err) {
    next(err);
  }
};

exports.updateJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'EMPLOYER') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.embeddingVector;

    const job = await prisma.job.update({
      where: { id: req.params.id },
      data: updateData
    });
    const { embeddingVector, ...rest } = job;
    res.json(rest);
  } catch (err) {
    next(err);
  }
};

exports.deleteJob = async (req, res, next) => {
  try {
    if (req.user.role !== 'EMPLOYER') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    await prisma.job.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Job deleted' });
  } catch (err) {
    next(err);
  }
};
