import jwt from 'jsonwebtoken';
import config from '../config/environment.js';
import { authenticateCustomer } from '../customers/customer-service.js';

const TOKEN_EXPIRES_IN = '1h';

export const login = async ({ email, password }) => {
  const customer = await authenticateCustomer({ email, password });
  const token = jwt.sign(
    {
      sub: customer.id,
      email: customer.email,
    },
    config.jwtSecret,
    { expiresIn: TOKEN_EXPIRES_IN },
  );
  return { token, customer };
};
