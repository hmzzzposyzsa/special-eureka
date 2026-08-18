const { loadMatches } = require('../lib/store');
const { applyCors } = require('../lib/cors');

module.exports = (req, res) => {
  if (applyCors(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const matches = loadMatches();
  res.status(200).json({
    host: req.headers.host,
    matches: Object.values(matches)
  });
};
