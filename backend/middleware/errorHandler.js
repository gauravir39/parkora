export function errorHandler(err, req, res, next) {
  console.error('[Error Handler]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.',
    errors: err.errors || null
  });
}
