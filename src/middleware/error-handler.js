import HttpError from '../lib/http-error.js';
import config from '../config/environment.js';

const errorHandler = (err, req, res, _next) => {
  const error = err instanceof HttpError
    ? err
    : new HttpError(500, 'Internal server error');

  const payload = {
    statusCode: error.statusCode,
    message: error.message,
  };

  if (config.env !== 'production' && error.details) {
    payload.details = error.details;
  }

  if (config.env !== 'production' && !(err instanceof HttpError)) {
    payload.stack = err.stack;
  }

  res.status(payload.statusCode).json(payload);
};

export default errorHandler;
