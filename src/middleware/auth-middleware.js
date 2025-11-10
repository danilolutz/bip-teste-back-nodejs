import jwt from 'jsonwebtoken';
import HttpError from '../lib/http-error.js';
import config from '../config/environment.js';

const authMiddleware = (req, res, next) => {
  const authorization = req.headers.authorization || '';
  if (!authorization.toLowerCase().startsWith('bearer ')) {
    throw new HttpError(401, 'Authentication token missing');
  }

  const token = authorization.slice(7);

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = payload;
    next();
  } catch (error) {
    throw new HttpError(401, 'Invalid or expired token');
  }
};

export default authMiddleware;
