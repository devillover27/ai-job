const express = require('express');
const router = express.Router();
const atsController = require('../controllers/ats.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/score', authMiddleware, atsController.score);
router.get('/history', authMiddleware, atsController.history);

module.exports = router;
