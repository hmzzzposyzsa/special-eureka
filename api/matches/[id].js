const { loadMatches, saveMatches } = require('../../lib/store');
const { applyCors } = require('../../lib/cors');

module.exports = (req, res) => {
  if (applyCors(req, res)) return;

  const { id } = req.query;
  const matches = loadMatches();

  if (!matches[id]) {
    return res.status(404).json({ error: 'Match not found' });
  }

  if (req.method === 'GET') {
    return res.status(200).json(matches[id]);
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body || {};
  const match = matches[id];

  if (body.name !== undefined) match.name = body.name;
  if (body.matchLabel !== undefined) match.matchLabel = body.matchLabel;
  if (body.team1 !== undefined) match.team1 = String(body.team1).toUpperCase();
  if (body.team2 !== undefined) match.team2 = String(body.team2).toUpperCase();
  if (body.score1 !== undefined) match.score1 = parseInt(body.score1) || 0;
  if (body.score2 !== undefined) match.score2 = parseInt(body.score2) || 0;
  if (body.bestOf !== undefined) match.bestOf = parseInt(body.bestOf) || 3;
  if (body.boxWidth !== undefined) match.boxWidth = parseInt(body.boxWidth) || 380;
  if (body.centerGap !== undefined) match.centerGap = parseInt(body.centerGap) || 160;

  // Timer control: 'start' | 'pause' | 'reset'
  if (body.timerAction) {
    const now = Date.now();
    if (body.timerAction === 'start' && !match.timerRunning) {
      match.timerRunning = true;
      match.timerStartedAt = now;
    } else if (body.timerAction === 'pause' && match.timerRunning) {
      match.timerElapsedMs += now - match.timerStartedAt;
      match.timerRunning = false;
      match.timerStartedAt = null;
    } else if (body.timerAction === 'reset') {
      match.timerRunning = false;
      match.timerStartedAt = null;
      match.timerElapsedMs = 0;
    }
  }

  saveMatches(matches);
  res.status(200).json(match);
};
