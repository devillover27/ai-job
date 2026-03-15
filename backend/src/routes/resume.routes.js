const express = require('express');
const router = express.Router();
const resumeController = require('../controllers/resume.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/upload', authMiddleware, resumeController.upload, resumeController.uploadResume);
router.get('/my', authMiddleware, resumeController.getMyResumes);

module.exports = router;
