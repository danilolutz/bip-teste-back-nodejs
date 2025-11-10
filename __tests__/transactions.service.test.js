import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createCustomer } from '../src/customers/customer-service.js';
import { createAccount, getAccountSummary } from '../src/accounts/account-service.js';
import Account from '../src/accounts/account-model.js';
import {
  depositIntoAccount,
  withdrawFromAccount,
  transferBetweenAccounts,
} from '../src/transactions/transaction-service.js';

describe('Transaction service', () => {
  let mongo;

  const uniqueSuffix = () => Math.random().toString(36).slice(2, 8);

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  afterEach(async () => {
    await mongoose.connection.db.dropDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  const createCustomerAndAccount = async () => {
    const suffix = uniqueSuffix();
    const customer = await createCustomer({
      name: `User ${suffix}`,
      email: `user.${suffix}@example.com`,
      password: 'secret123',
      document: `${Date.now()}${suffix}`.slice(0, 14),
    });

    const account = await createAccount({ customerId: customer.id, currency: 'BRL' });
    return { customer, account };
  };

  it('performs deposits and updates balance snapshot', async () => {
    const { customer, account } = await createCustomerAndAccount();

    const transaction = await depositIntoAccount({
      accountId: account.id,
      customerId: customer.id,
      amount: 250,
      description: 'Salary',
    });

    expect(transaction.type).toBe('deposit');
    expect(transaction.metadata.direction).toBe('in');

    const updatedAccount = await Account.findById(account.id);
    expect(updatedAccount.balance).toBe(250);
  });

  it('prevents withdrawals when funds are insufficient', async () => {
    const { customer, account } = await createCustomerAndAccount();

    await expect(
      withdrawFromAccount({
        accountId: account.id,
        customerId: customer.id,
        amount: 100,
        description: 'Attempted withdraw',
      }),
    ).rejects.toThrow('Insufficient funds');
  });

  it('transfers value between accounts and mirrors transactions', async () => {
    const source = await createCustomerAndAccount();
    const destination = await createCustomerAndAccount();

    await depositIntoAccount({
      accountId: source.account.id,
      customerId: source.customer.id,
      amount: 500,
    });

    const result = await transferBetweenAccounts({
      sourceAccountId: source.account.id,
      customerId: source.customer.id,
      destinationAccountId: destination.account.id,
      amount: 200,
      description: 'Payment',
    });

    const refreshedSource = await Account.findById(source.account.id);
    const refreshedDestination = await Account.findById(destination.account.id);

    expect(refreshedSource.balance).toBe(300);
    expect(refreshedDestination.balance).toBe(200);
    expect(result.debit.metadata.destinationAccount).toBe(destination.account.id);
    expect(result.credit.metadata.sourceAccount).toBe(source.account.id);
  });

  it('returns aggregated summary with totals and net flow', async () => {
    const source = await createCustomerAndAccount();
    const destination = await createCustomerAndAccount();

    await depositIntoAccount({
      accountId: source.account.id,
      customerId: source.customer.id,
      amount: 1000,
    });

    await withdrawFromAccount({
      accountId: source.account.id,
      customerId: source.customer.id,
      amount: 200,
    });

    await transferBetweenAccounts({
      sourceAccountId: source.account.id,
      customerId: source.customer.id,
      destinationAccountId: destination.account.id,
      amount: 300,
    });

    const summary = await getAccountSummary({
      accountId: source.account.id,
      customerId: source.customer.id,
    });

    expect(summary.account.balance).toBe(500);

    const totals = summary.totalsByType.reduce((acc, item) => {
      acc[item.type] = item.totalAmount;
      return acc;
    }, {});

    expect(totals.deposit).toBe(1000);
    expect(totals.withdraw).toBe(200);
    expect(totals.transfer).toBe(300);
    expect(summary.netFlow).toBe(500);
  });
});
