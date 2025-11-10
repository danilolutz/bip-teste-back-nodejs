import { Router } from 'express';
import Joi from 'joi';
import authMiddleware from '../middleware/auth-middleware.js';
import validateRequest from '../middleware/validate-request.js';
import catchAsync from '../lib/catch-async.js';
import {
  createAccount,
  getAccounts,
  getAccountForCustomer,
  getAccountSummary,
} from './account-service.js';
import {
  depositIntoAccount,
  withdrawFromAccount,
  transferBetweenAccounts,
  listTransactionsForAccount,
} from '../transactions/transaction-service.js';

const router = Router();

const accountId = Joi.string().hex().length(24).required();
const emptyObject = Joi.object().max(0);

const createAccountSchema = Joi.object({
  body: Joi.object({
    currency: Joi.string().length(3).uppercase().default('BRL'),
  }),
  params: emptyObject,
  query: emptyObject,
});

/**
 * @swagger
 * /api/accounts:
 *   post:
 *     summary: Cria uma nova conta para o cliente autenticado
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               currency:
 *                 type: string
 *                 example: BRL
 *     responses:
 *       201:
 *         description: Conta criada
 *       401:
 *         description: Não autorizado
 */
router.post(
  '/',
  authMiddleware,
  validateRequest(createAccountSchema),
  catchAsync(async (req, res) => {
    const account = await createAccount({
      customerId: req.user.sub,
      currency: req.body.currency,
    });
    res.status(201).json(account);
  }),
);

/**
 * @swagger
 * /api/accounts:
 *   get:
 *     summary: Lista contas do cliente autenticado
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de contas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Account'
 */
router.get(
  '/',
  authMiddleware,
  catchAsync(async (req, res) => {
    const accounts = await getAccounts(req.user.sub);
    res.json(accounts);
  }),
);

/**
 * @swagger
 * /api/accounts/{accountId}:
 *   get:
 *     summary: Detalha uma conta específica
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: accountId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Conta retornada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Account'
 *       404:
 *         description: Conta não encontrada
 */
router.get(
  '/:accountId',
  authMiddleware,
  validateRequest(
    Joi.object({
      params: Joi.object({ accountId }),
      body: emptyObject,
      query: emptyObject,
    }),
  ),
  catchAsync(async (req, res) => {
    const account = await getAccountForCustomer(req.params.accountId, req.user.sub);
    res.json(account);
  }),
);

/**
 * @swagger
 * /api/accounts/{accountId}/summary:
 *   get:
 *     summary: Retorna resumo agregado da conta
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: accountId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: from
 *         in: query
 *         schema:
 *           type: string
 *           format: date-time
 *       - name: to
 *         in: query
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Resumo financeiro
 */
router.get(
  '/:accountId/summary',
  authMiddleware,
  validateRequest(
    Joi.object({
      params: Joi.object({ accountId }),
      query: Joi.object({
        from: Joi.date().iso().optional(),
        to: Joi.date().iso().optional(),
      }),
      body: emptyObject,
    }),
  ),
  catchAsync(async (req, res) => {
    const summary = await getAccountSummary({
      accountId: req.params.accountId,
      customerId: req.user.sub,
      from: req.query.from,
      to: req.query.to,
    });
    res.json(summary);
  }),
);

const moneySchema = Joi.number().positive().required();

/**
 * @swagger
 * /api/accounts/{accountId}/deposit:
 *   post:
 *     summary: Realiza depósito na conta
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: accountId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       201:
 *         description: Depósito registrado
 */
router.post(
  '/:accountId/deposit',
  authMiddleware,
  validateRequest(
    Joi.object({
      params: Joi.object({ accountId }),
      body: Joi.object({
        amount: moneySchema,
        description: Joi.string().allow('', null),
        category: Joi.string().allow('', null),
      }),
      query: emptyObject,
    }),
  ),
  catchAsync(async (req, res) => {
    const transaction = await depositIntoAccount({
      accountId: req.params.accountId,
      customerId: req.user.sub,
      amount: req.body.amount,
      description: req.body.description,
      category: req.body.category,
    });
    res.status(201).json(transaction);
  }),
);

/**
 * @swagger
 * /api/accounts/{accountId}/withdraw:
 *   post:
 *     summary: Realiza saque na conta
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: accountId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       201:
 *         description: Saque registrado
 *       400:
 *         description: Saldo insuficiente
 */
router.post(
  '/:accountId/withdraw',
  authMiddleware,
  validateRequest(
    Joi.object({
      params: Joi.object({ accountId }),
      body: Joi.object({
        amount: moneySchema,
        description: Joi.string().allow('', null),
        category: Joi.string().allow('', null),
      }),
      query: emptyObject,
    }),
  ),
  catchAsync(async (req, res) => {
    const transaction = await withdrawFromAccount({
      accountId: req.params.accountId,
      customerId: req.user.sub,
      amount: req.body.amount,
      description: req.body.description,
      category: req.body.category,
    });
    res.status(201).json(transaction);
  }),
);

/**
 * @swagger
 * /api/accounts/{accountId}/transfer:
 *   post:
 *     summary: Transfere valores entre contas
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: accountId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [destinationAccountId, amount]
 *             properties:
 *               destinationAccountId:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Transferência realizada
 */
router.post(
  '/:accountId/transfer',
  authMiddleware,
  validateRequest(
    Joi.object({
      params: Joi.object({ accountId }),
      body: Joi.object({
        destinationAccountId: accountId,
        amount: moneySchema,
        description: Joi.string().allow('', null),
      }),
      query: emptyObject,
    }),
  ),
  catchAsync(async (req, res) => {
    const transfer = await transferBetweenAccounts({
      sourceAccountId: req.params.accountId,
      customerId: req.user.sub,
      destinationAccountId: req.body.destinationAccountId,
      amount: req.body.amount,
      description: req.body.description,
    });
    res.status(201).json(transfer);
  }),
);

/**
 * @swagger
 * /api/accounts/{accountId}/transactions:
 *   get:
 *     summary: Lista transações recentes da conta
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: accountId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *     responses:
 *       200:
 *         description: Transações retornadas
 */
router.get(
  '/:accountId/transactions',
  authMiddleware,
  validateRequest(
    Joi.object({
      params: Joi.object({ accountId }),
      query: Joi.object({
        limit: Joi.number().integer().min(1).max(100).default(20),
      }),
      body: Joi.object().empty({}),
    }),
  ),
  catchAsync(async (req, res) => {
    const result = await listTransactionsForAccount({
      accountId: req.params.accountId,
      customerId: req.user.sub,
      limit: Number(req.query.limit),
    });
    res.json(result);
  }),
);

export default router;
