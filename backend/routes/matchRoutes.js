const express = require('express');
const { createMatch, getMatches, getMatchById, updateScore } = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
    .get(protect, getMatches)
    .post(protect, createMatch);

router.route('/:id')
    .get(protect, getMatchById);

router.route('/:id/score')
    .put(protect, updateScore);

module.exports = router;
