// Small helpers shared by routes/models
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const parseTags = v => {
  if (Array.isArray(v)) return v;
  try { return JSON.parse(v || '[]'); } catch { return []; }
};

const toProduct = r => r && { ...r, tags: parseTags(r.tags) };

module.exports = { asyncHandler, toProduct };
