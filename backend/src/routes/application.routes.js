const express = require('express');
const router = express.Router();
const appController = require('../controllers/application.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/', authMiddleware, appController.apply);
router.get('/my', authMiddleware, appController.myApplications);
router.get('/job/:jobId', authMiddleware, appController.jobApplications);
router.patch('/:id/status', authMiddleware, appController.updateStatus);

module.exports = router;
