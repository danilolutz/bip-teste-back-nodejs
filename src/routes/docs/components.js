/**
 * @swagger
 * components:
 *   schemas:
 *     Customer:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         document:
 *           type: string
 *     Account:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         accountNumber:
 *           type: string
 *         balance:
 *           type: number
 *         currency:
 *           type: string
 *         status:
 *           type: string
 *           enum: [active, blocked]
 *     Transaction:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         type:
 *           type: string
 *           enum: [deposit, withdraw, transfer]
 *         amount:
 *           type: number
 *         description:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 */
