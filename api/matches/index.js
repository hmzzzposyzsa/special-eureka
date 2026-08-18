const { loadMatches, saveMatches } = require('../../lib/store');
const { applyCors } = require('../../lib/cors');

module.exports = (req, res) => {
  if (applyCors(req, res)) return;

  if (req.method === 'GET') {
    const matches = loadMatches();
    return res.status(200).json(Object.values(matches));
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, bestOf } = req.body || {};
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const matches = loadMatches();
  const id = Date.now().toString();
  matches[id] = {
    id,
    name,
    matchLabel: `MATCH ${Object.keys(matches).length + 1}`,
    team1: 'TEAM A',
    team2: 'TEAM B',
    score1: 0,
    score2: 0,
    bestOf: parseInt(bestOf) || 3,
    boxWidth: 380,
    centerGap: 160,
    timerElapsedMs: 0,
    timerRunning: false,
    timerStartedAt: null
  };
  saveMatches(matches);
  res.status(200).json(matches[id]);
};
