import { Router } from 'express';
import Joi from 'joi';
import validateRequest from '../middleware/validate-request.js';
import catchAsync from '../lib/catch-async.js';
import { login } from './auth-service.js';

const router = Router();

const emptyObject = Joi.object().max(0);

const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
  params: emptyObject,
  query: emptyObject,
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Autentica um cliente e retorna JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: Token emitido
 *       401:
 *         description: Credenciais inválidas
 */
router.post(
  '/login',
  validateRequest(loginSchema),
  catchAsync(async (req, res) => {
    const { token, customer } = await login(req.body);
    res.json({ token, customer });
  }),
);

export default router;
