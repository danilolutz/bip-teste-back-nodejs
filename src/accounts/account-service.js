import mongoose from 'mongoose';
import Account from './account-model.js';
import HttpError from '../lib/http-error.js';
import Transaction from '../transactions/transaction-model.js';
import { findCustomerById } from '../customers/customer-service.js';

const generateAccountNumber = async () => {
  const accountNumber = `${Math.floor(100000 + Math.random() * 900000)}-${Date.now().toString().slice(-4)}`;
  const exists = await Account.exists({ accountNumber });
  if (exists) {
    return generateAccountNumber();
  }
  return accountNumber;
};

export const createAccount = async ({ customerId, currency = 'BRL' }) => {
  await findCustomerById(customerId);
  const accountNumber = await generateAccountNumber();
  const normalizedCurrency = (currency || 'BRL').toUpperCase();
  const account = await Account.create({
    customer: customerId,
    currency: normalizedCurrency,
    accountNumber,
  });
  return account;
};

export const getAccounts = async customerId => Account.find({ customer: customerId }).sort({ createdAt: -1 }).lean();

export const getAccountForCustomer = async (accountId, customerId) => {
  if (!mongoose.Types.ObjectId.isValid(accountId)) {
    throw new HttpError(400, 'Invalid account id');
  }

  const account = await Account.findOne({ _id: accountId, customer: customerId });

  if (!account) {
    throw new HttpError(404, 'Account not found');
  }

  return account;
};

export const ensureAccountActive = account => {
  if (account.status !== 'active') {
    throw new HttpError(403, 'Account is blocked');
  }
};

export const getAccountSummary = async ({ accountId, customerId, from, to }) => {
  const account = await getAccountForCustomer(accountId, customerId);

  const match = { account: account._id };
  if (from || to) {
    match.createdAt = {};
    if (from) {
      match.createdAt.$gte = new Date(from);
    }
    if (to) {
      match.createdAt.$lte = new Date(to);
    }
  }

  const pipeline = [
    { $match: match },
    {
      $facet: {
        totalsByType: [
          {
            $group: {
              _id: '$type',
              totalAmount: { $sum: '$amount' },
              operations: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 0,
              type: '$_id',
              totalAmount: 1,
              operations: 1,
            },
          },
        ],
        netFlow: [
          {
            $group: {
              _id: null,
              amount: {
                $sum: {
                  $switch: {
                    branches: [
                      { case: { $eq: ['$type', 'deposit'] }, then: '$amount' },
                      {
                        case: {
                          $and: [
                            { $eq: ['$type', 'transfer'] },
                            { $eq: ['$metadata.direction', 'in'] },
                          ],
                        },
                        then: '$amount',
                      },
                      {
                        case: { $eq: ['$type', 'withdraw'] },
                        then: { $multiply: ['$amount', -1] },
                      },
                      {
                        case: {
                          $and: [
                            { $eq: ['$type', 'transfer'] },
                            { $eq: ['$metadata.direction', 'out'] },
                          ],
                        },
                        then: { $multiply: ['$amount', -1] },
                      },
                    ],
                    default: 0,
                  },
                },
              },
            },
          },
          { $project: { _id: 0, amount: 1 } },
        ],
      },
    },
    {
      $project: {
        totalsByType: 1,
        netFlow: { $ifNull: [{ $first: '$netFlow.amount' }, 0] },
      },
    },
  ];

  const [result] = await Transaction.aggregate(pipeline);

  return {
    account: {
      id: account.id,
      accountNumber: account.accountNumber,
      currency: account.currency,
      balance: account.balance,
    },
    window: {
      from: from ? new Date(from) : null,
      to: to ? new Date(to) : null,
    },
    totalsByType: result?.totalsByType || [],
    netFlow: result?.netFlow || 0,
  };
};
