// lib/cors.js
// Allows the downloaded standalone overlay HTML (used as a local file in OBS,
// origin "null") and any other origin to call the API with fetch().
function applyCors(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true; // caller should stop
  }
  return false;
}

module.exports = { applyCors };
