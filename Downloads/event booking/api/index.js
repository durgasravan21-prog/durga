import app from '../api-dist/index.js';
export default function(req, res) {
  // Restore the original URL so Express routes match correctly
  if (req.headers['x-now-route-matches']) {
    const matches = new URLSearchParams(req.headers['x-now-route-matches']);
    const originalPath = matches.get('1');
    if (originalPath) {
      req.url = `/api/${originalPath}`;
    }
  }
  return app(req, res);
}
