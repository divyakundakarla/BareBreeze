// routes/recommendRoutes.js — rule-based recommendation scoring
const express      = require('express');
const router       = express.Router();
const ProductModel = require('../models/productModel');
const { asyncHandler } = require('../utils');

// GET /api/recommend?sweat=High&use=Running
router.get('/', asyncHandler(async (req, res) => {
  const { sweat = 'Medium', use = 'Running' } = req.query;
  const useMap = { Running: 'Runner', Casual: 'Casual', Gym: 'Sport', Formal: 'Formal' };

  const scored = (await ProductModel.getAll()).map(p => {
    let score = 0;
    if (p.sweat === sweat) score += 40;
    else if ((sweat === 'High' && p.sweat === 'Medium') || (sweat === 'Low' && p.sweat === 'Medium')) score += 20;
    if (p.category === useMap[use]) score += 35;
    score += p.rating * 5;
    score += Math.min(p.reviews / 10, 10);
    return { ...p, matchScore: Math.round(score) };
  })
  .sort((a, b) => b.matchScore - a.matchScore)
  .slice(0, 6);

  res.json({ success: true, sweat, use, count: scored.length, recommendations: scored });
}));

module.exports = router;
