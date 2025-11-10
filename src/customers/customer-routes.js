import { Router } from 'express';
import Joi from 'joi';
import catchAsync from '../lib/catch-async.js';
import validateRequest from '../middleware/validate-request.js';
import { createCustomer, findCustomerById } from './customer-service.js';
import authMiddleware from '../middleware/auth-middleware.js';

const router = Router();

const emptyObject = Joi.object().max(0);

const createCustomerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(3).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    document: Joi.string().min(11).max(14).required(),
  }),
  params: emptyObject,
  query: emptyObject,
});

/**
 * @swagger
 * /api/customers:
 *   post:
 *     summary: Cria um novo cliente
 *     tags: [Customers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - document
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               document:
 *                 type: string
 *     responses:
 *       201:
 *         description: Cliente criado
 *       409:
 *         description: Cliente já existente
 */
router.post(
  '/',
  validateRequest(createCustomerSchema),
  catchAsync(async (req, res) => {
    const customer = await createCustomer(req.body);
    res.status(201).json(customer);
  }),
);

/**
 * @swagger
 * /api/customers/me:
 *   get:
 *     summary: Retorna o cliente autenticado
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cliente retornado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Customer'
 *       401:
 *         description: Não autorizado
 */
router.get(
  '/me',
  authMiddleware,
  catchAsync(async (req, res) => {
    const customer = await findCustomerById(req.user.sub);
    res.json(customer);
  }),
);

export default router;
