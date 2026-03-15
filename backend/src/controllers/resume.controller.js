const prisma = require('../prismaClient');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const pdf = require('pdf-parse');

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${req.user.userId}-${Date.now()}-${file.originalname}`);
  }
});

exports.upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
}).single('resume');

exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { userId } = req.user;
    const filePath = req.file.path;
    const originalFilename = req.file.originalname;

    // 1. Extract raw text from PDF
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdf(dataBuffer);
    const text = pdfData.text;

    // 2. Send text to AI microservice
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const aiResponse = await axios.post(`${aiUrl}/parse-resume`, { text });

    const parsedData = aiResponse.data;

    // 3. Save to database
    // Deselect current primary
    await prisma.resume.updateMany({
      where: { userId },
      data: { isPrimary: false }
    });

    const resume = await prisma.resume.create({
      data: {
        userId,
        filePath: filePath.replace(/\\/g, '/'),
        originalFilename,
        parsedSkills: parsedData.skills || [],
        parsedExperience: parsedData.experience || [],
        parsedEducation: parsedData.education || [],
        parsedKeywords: parsedData.keywords || [],
        embeddingVector: JSON.stringify(parsedData.embedding),
        isPrimary: true
      }
    });

    res.json(resume);
  } catch (err) {
    if (req.file && fs.existsSync(req.file.path)) {
       fs.unlinkSync(req.file.path);
    }
    next(err);
  }
};

exports.getMyResumes = async (req, res, next) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' }
    });
    // exclude vector to reduce payload size
    const sanitized = resumes.map(r => {
      const { embeddingVector, ...rest } = r;
      return rest;
    });
    res.json(sanitized);
  } catch (err) {
    next(err);
  }
};
