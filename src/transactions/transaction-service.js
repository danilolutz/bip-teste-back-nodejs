import mongoose from 'mongoose';
import Transaction from './transaction-model.js';
import HttpError from '../lib/http-error.js';
import Account from '../accounts/account-model.js';
import { ensureAccountActive, getAccountForCustomer } from '../accounts/account-service.js';

const MIN_AMOUNT = 0.01;

const assertAmount = amount => {
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount < MIN_AMOUNT) {
    throw new HttpError(400, 'Amount must be greater than zero');
  }
};

const createTransaction = async ({ account, type, amount, description, category, metadata }) =>
  Transaction.create({
    account: account._id,
    type,
    amount,
    description,
    category,
    metadata,
    balanceSnapshot: account.balance,
  });

export const depositIntoAccount = async ({
  accountId,
  customerId,
  amount,
  description,
  category = 'deposit',
}) => {
  assertAmount(amount);
  const account = await getAccountForCustomer(accountId, customerId);
  ensureAccountActive(account);

  account.balance += amount;
  await account.save();

  return createTransaction({
    account,
    type: 'deposit',
    amount,
    description,
    category,
    metadata: { direction: 'in' },
  });
};

export const withdrawFromAccount = async ({
  accountId,
  customerId,
  amount,
  description,
  category = 'withdraw',
}) => {
  assertAmount(amount);
  const account = await getAccountForCustomer(accountId, customerId);
  ensureAccountActive(account);

  if (account.balance < amount) {
    throw new HttpError(400, 'Insufficient funds');
  }

  account.balance -= amount;
  await account.save();

  return createTransaction({
    account,
    type: 'withdraw',
    amount,
    description,
    category,
    metadata: { direction: 'out' },
  });
};

export const transferBetweenAccounts = async ({
  sourceAccountId,
  customerId,
  destinationAccountId,
  amount,
  description,
}) => {
  if (sourceAccountId === destinationAccountId) {
    throw new HttpError(400, 'Destination account must be different');
  }

  assertAmount(amount);

  const sourceAccount = await getAccountForCustomer(sourceAccountId, customerId);
  ensureAccountActive(sourceAccount);

  if (!mongoose.Types.ObjectId.isValid(destinationAccountId)) {
    throw new HttpError(400, 'Invalid destination account');
  }

  const destinationAccount = await Account.findById(destinationAccountId);
  if (!destinationAccount) {
    throw new HttpError(404, 'Destination account not found');
  }

  ensureAccountActive(destinationAccount);

  if (sourceAccount.balance < amount) {
    throw new HttpError(400, 'Insufficient funds');
  }

  sourceAccount.balance -= amount;
  destinationAccount.balance += amount;

  await Promise.all([sourceAccount.save(), destinationAccount.save()]);

  const [debit, credit] = await Promise.all([
    createTransaction({
      account: sourceAccount,
      type: 'transfer',
      amount,
      description,
      category: 'transfer',
      metadata: {
        direction: 'out',
        destinationAccount: destinationAccount.id,
      },
    }),
    createTransaction({
      account: destinationAccount,
      type: 'transfer',
      amount,
      description: description || 'Transfer received',
      category: 'transfer',
      metadata: {
        direction: 'in',
        sourceAccount: sourceAccount.id,
      },
    }),
  ]);

  return { debit, credit };
};

export const listTransactionsForAccount = async ({
  accountId,
  customerId,
  limit = 20,
}) => {
  const account = await getAccountForCustomer(accountId, customerId);
  const transactions = await Transaction.find({ account: account._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return {
    account: {
      id: account.id,
      accountNumber: account.accountNumber,
      currency: account.currency,
      balance: account.balance,
    },
    transactions,
  };
};
