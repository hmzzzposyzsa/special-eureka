// lib/store.js
// Simple persistence layer for Vercel serverless functions.
//
// IMPORTANT: Vercel serverless functions are stateless between cold starts and
// can run on multiple parallel instances. There is no writable, shared disk.
// This store keeps data in memory (fast, works while a function instance is
// "warm") and mirrors it to /tmp (survives repeated calls on the SAME warm
// instance, but not across cold starts / different instances).
//
// For a single-operator overlay tool (one dashboard + one OBS browser source)
// this is fine in practice. If you need guaranteed persistence across
// deploys/instances, swap this file for Vercel KV / Upstash Redis - the rest
// of the API code does not need to change, only loadMatches()/saveMatches().

const fs = require('fs');
const path = require('path');

const SEED_FILE = path.join(process.cwd(), 'matches.seed.json');
const TMP_FILE = '/tmp/matches.json';

// Keep a copy in module memory too - survives across invocations on the same
// warm Lambda instance even faster than re-reading /tmp every time.
let cache = null;

function readSeed() {
  try {
    return JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

function loadMatches() {
  if (cache) return cache;

  try {
    if (fs.existsSync(TMP_FILE)) {
      cache = JSON.parse(fs.readFileSync(TMP_FILE, 'utf8'));
      return cache;
    }
  } catch (e) {
    console.error('Failed to read /tmp match store:', e);
  }

  cache = readSeed();
  persist(cache);
  return cache;
}

function persist(matches) {
  try {
    fs.writeFileSync(TMP_FILE, JSON.stringify(matches, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to persist matches to /tmp:', e);
  }
}

function saveMatches(matches) {
  cache = matches;
  persist(matches);
}

module.exports = { loadMatches, saveMatches };
