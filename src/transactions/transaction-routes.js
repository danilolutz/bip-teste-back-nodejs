import { Router } from 'express';
import Joi from 'joi';
import authMiddleware from '../middleware/auth-middleware.js';
import validateRequest from '../middleware/validate-request.js';
import catchAsync from '../lib/catch-async.js';
import { listTransactionsForAccount } from './transaction-service.js';

const router = Router();

/**
 * @swagger
 * /api/transactions/account/{accountId}:
 *   get:
 *     summary: Lista transações da conta (atalho)
 *     tags: [Transactions]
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
  '/account/:accountId',
  authMiddleware,
  validateRequest(
    Joi.object({
      params: Joi.object({
        accountId: Joi.string().hex().length(24).required(),
      }),
      query: Joi.object({
        limit: Joi.number().integer().min(1).max(100).default(20),
      }),
      body: Joi.object().max(0),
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
