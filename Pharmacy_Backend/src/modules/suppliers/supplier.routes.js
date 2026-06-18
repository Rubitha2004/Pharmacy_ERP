import express from 'express';
import { authenticate } from '../../shared/middleware/authenticate.js';
import { authorize } from '../../shared/middleware/authorize.js';
import { supplierController } from './supplier.controller.js';
import { supplierValidation, toggleStatusValidation, queryParamsValidation } from './supplier.validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

const {
  create, getAll, getById, update, toggleStatus, delete: deleteSupplier,
  getExpiringLicenses, exportCSV
} = supplierController;

// Allowed roles for basic operations
const accessRoles = ['Super Admin', 'Admin', 'Pharmacist', 'Store Manager'];

router.post('/', authorize(...accessRoles), supplierValidation, create);

router.get('/', authorize(...accessRoles), queryParamsValidation, getAll);

// Specific routes BEFORE :id routes
router.get('/expiring-licenses', authorize(...accessRoles), queryParamsValidation, getExpiringLicenses);
router.get('/export', authorize(...accessRoles), queryParamsValidation, exportCSV);

router.get('/:id', authorize(...accessRoles), getById);

router.put('/:id', authorize(...accessRoles), supplierValidation, update);

router.patch('/:id/status', authorize('Super Admin', 'Admin', 'Store Manager'), toggleStatusValidation, toggleStatus);

router.delete('/:id', authorize('Super Admin', 'Admin'), deleteSupplier);

export default router;
