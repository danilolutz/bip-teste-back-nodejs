import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

describe('Financial accounts API', () => {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  afterEach(async () => {
    await mongoose.connection.db.dropDatabase();
  });

  const createCustomer = payload =>
    request(app).post('/api/customers').send(payload);

  const login = payload => request(app).post('/api/auth/login').send(payload);

  const createAccount = token =>
    request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${token}`)
      .send({ currency: 'BRL' });

  it('rejects requests without authentication', async () => {
    const response = await request(app).get('/api/accounts');
    expect(response.status).toBe(401);
  });

  it('manages the lifecycle of accounts and transactions', async () => {
    await createCustomer({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'secret123',
      document: '12345678901',
    });

    const loginResponse = await login({
      email: 'alice@example.com',
      password: 'secret123',
    });

    expect(loginResponse.status).toBe(200);
    const token = loginResponse.body.token;

    const accountResponse = await createAccount(token);
    expect(accountResponse.status).toBe(201);
    const accountId = accountResponse.body._id;

    const depositResponse = await request(app)
      .post(`/api/accounts/${accountId}/deposit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 1000, description: 'Initial deposit' });
    expect(depositResponse.status).toBe(201);
    expect(depositResponse.body.balanceSnapshot).toBe(1000);

    const withdrawResponse = await request(app)
      .post(`/api/accounts/${accountId}/withdraw`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 200, description: 'Bill payment' });
    expect(withdrawResponse.status).toBe(201);
    expect(withdrawResponse.body.balanceSnapshot).toBe(800);

    await createCustomer({
      name: 'Bob Example',
      email: 'bob@example.com',
      password: 'secret123',
      document: '10987654321',
    });

    const bobLogin = await login({
      email: 'bob@example.com',
      password: 'secret123',
    });
    const bobToken = bobLogin.body.token;

    const bobAccountResponse = await createAccount(bobToken);
    const bobAccountId = bobAccountResponse.body._id;

    const transferResponse = await request(app)
      .post(`/api/accounts/${accountId}/transfer`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        destinationAccountId: bobAccountId,
        amount: 300,
        description: 'Rent payment',
      });

    expect(transferResponse.status).toBe(201);
    expect(transferResponse.body.debit.balanceSnapshot).toBe(500);

    const transactionsResponse = await request(app)
      .get(`/api/accounts/${accountId}/transactions`)
      .set('Authorization', `Bearer ${token}`)
      .query({ limit: 10 });

    expect(transactionsResponse.status).toBe(200);
    expect(transactionsResponse.body.transactions).toHaveLength(3);

    const summaryResponse = await request(app)
      .get(`/api/accounts/${accountId}/summary`)
      .set('Authorization', `Bearer ${token}`);

    expect(summaryResponse.status).toBe(200);
    expect(summaryResponse.body.account.balance).toBe(500);

    const totals = summaryResponse.body.totalsByType.reduce((acc, item) => {
      acc[item.type] = item.totalAmount;
      return acc;
    }, {});

    expect(totals.deposit).toBe(1000);
    expect(totals.withdraw).toBe(200);
    expect(totals.transfer).toBe(300);
    expect(summaryResponse.body.netFlow).toBe(500);
  });
});
