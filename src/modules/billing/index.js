import express from 'express';
import { billingController } from './billing.module.js';
import { authenticate } from '../../shared/middleware/authenticate.js';
const router = express.Router();
router.use(authenticate);

// Bills
router.get('/bills', billingController.getAllBills);
router.get('/bills/:id', billingController.getBillById);
router.post('/bills', billingController.createBill);
router.put('/bills/:id', billingController.updateBill);

// Payments
router.post('/payments', billingController.addPayment);

// Cash Register
router.get('/cash-register', billingController.getRegisters);
router.post('/cash-register/open', billingController.openRegister);
router.put('/cash-register/:id/close', billingController.closeRegister);

export default router;
