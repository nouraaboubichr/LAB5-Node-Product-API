export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status <= 599 ? err.status : 500;
  if (status >= 500) console.error(err.stack);
  res.status(status).json({
    success: false,
    error: { status, message: status >= 500 ? 'Erreur interne du serveur' : err.message }
  });
};
