import bcrypt from 'bcryptjs';
import Customer from './customer-model.js';
import HttpError from '../lib/http-error.js';

const HASH_ROUNDS = 10;

export const createCustomer = async ({ name, email, password, document }) => {
  const exists = await Customer.findOne({
    $or: [{ email: email.toLowerCase() }, { document }],
  });

  if (exists) {
    throw new HttpError(409, 'Customer already exists');
  }

  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  const customer = await Customer.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    document,
  });

  return customer;
};

export const authenticateCustomer = async ({ email, password }) => {
  const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!customer) {
    throw new HttpError(401, 'Invalid credentials');
  }

  const isValid = await bcrypt.compare(password, customer.passwordHash);

  if (!isValid) {
    throw new HttpError(401, 'Invalid credentials');
  }

  return customer;
};

export const findCustomerById = async id => {
  const customer = await Customer.findById(id);
  if (!customer) {
    throw new HttpError(404, 'Customer not found');
  }
  return customer;
};
