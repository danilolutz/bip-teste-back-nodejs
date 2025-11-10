import { jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import authMiddleware from '../src/middleware/auth-middleware.js';

describe('authMiddleware', () => {
  it('throws when token header is missing', () => {
    const req = { headers: {} };
    expect(() => authMiddleware(req, {}, () => {})).toThrow('Authentication token missing');
  });

  it('throws when token is invalid', () => {
    const req = { headers: { authorization: 'Bearer invalid' } };
    expect(() => authMiddleware(req, {}, () => {})).toThrow('Invalid or expired token');
  });

  it('adds user payload to request when token is valid', () => {
    const token = jwt.sign({ sub: 'user-123', email: 'valid@example.com' }, process.env.JWT_SECRET || 'test-secret');
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();

    authMiddleware(req, {}, next);

    expect(req.user.sub).toBe('user-123');
    expect(next).toHaveBeenCalledTimes(1);
  });
});
