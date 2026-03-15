import express from 'express';
import protect from '../middlewares/authMiddleware.js';
import {
  getBalance,
  getStatement,
  transferMoney,
  getAllUsers,
} from '../controllers/accountController.js';

const router = express.Router();

// All routes below are protected (require valid JWT)

// GET /api/account/balance
router.get('/balance', protect, getBalance);

// GET /api/account/statement
router.get('/statement', protect, getStatement);

// POST /api/account/transfer
router.post('/transfer', protect, transferMoney);

// GET /api/users
router.get('/users', protect, getAllUsers);

export default router;
