import type { ErrorRequestHandler } from 'express';
export const handleApiErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) { next(err); return; }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request.' }); return;
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request is too large.' }); return;
  }
  console.error('Unhandled API request error');
  res.status(500).json({ error: 'Request could not be completed. Please try again.' });
};
