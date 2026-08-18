const fs = require('fs');
const path = require('path');
const { loadMatches } = require('../../lib/store');
const { applyCors } = require('../../lib/cors');

module.exports = (req, res) => {
  if (applyCors(req, res)) return;

  const { id } = req.query;
  const matches = loadMatches();
  if (!matches[id]) {
    return res.status(404).send('Match not found');
  }

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const serverUrl = `${proto}://${req.headers.host}`;
  const filePath = path.join(process.cwd(), 'public', 'overlay.html');

  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error loading overlay template');
    }

    let html = data.replace(
      '/* SERVER_URL_PLACEHOLDER */ ""',
      `/* SERVER_URL_PLACEHOLDER */ "${serverUrl}"`
    );
    html = html.replace(
      '/* MATCH_ID_PLACEHOLDER */ ""',
      `/* MATCH_ID_PLACEHOLDER */ "${id}"`
    );
    // Logo/asset paths need to be absolute since this file will be opened
    // from local disk in OBS ("Local File" browser source).
    html = html.replace(/src="assets\//g, `src="${serverUrl}/assets/`);

    res.setHeader('Content-disposition', `attachment; filename=overlay-live-${id}.html`);
    res.setHeader('Content-type', 'text/html');
    res.status(200).send(html);
  });
};
