const prisma = require('../prismaClient');

exports.apply = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { jobId, resumeId, coverLetter, matchScore } = req.body;

    const existingApp = await prisma.application.findFirst({
        where: { userId, jobId }
    });
    if (existingApp) return res.status(400).json({ error: 'Already applied' });

    const application = await prisma.application.create({
        data: {
            userId,
            jobId,
            resumeId,
            coverLetter,
            matchScore
        }
    });

    res.json(application);
  } catch (err) {
    next(err);
  }
};

exports.myApplications = async (req, res, next) => {
    try {
        const apps = await prisma.application.findMany({
            where: { userId: req.user.userId },
            include: { job: true },
            orderBy: { appliedAt: 'desc' }
        });
        res.json(apps);
    } catch (err) {
        next(err);
    }
};

exports.jobApplications = async (req, res, next) => {
    try {
        if (req.user.role !== 'EMPLOYER') return res.status(403).json({ error: 'Unauthorized' });

        const apps = await prisma.application.findMany({
            where: { jobId: req.params.jobId },
            include: { user: true, resume: true },
            orderBy: { matchScore: 'desc' } // AI ranking
        });
        res.json(apps);
    } catch (err) {
        next(err);
    }
};

exports.updateStatus = async (req, res, next) => {
    try {
        if (req.user.role !== 'EMPLOYER') return res.status(403).json({ error: 'Unauthorized' });
        
        const { status } = req.body;
        const app = await prisma.application.update({
            where: { id: req.params.id },
            data: { status }
        });
        res.json(app);
    } catch (err) {
        next(err);
    }
};
