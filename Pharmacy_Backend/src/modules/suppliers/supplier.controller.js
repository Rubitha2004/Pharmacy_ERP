import { validationResult } from 'express-validator';
import { supplierService } from './supplier.service.js';
import { toSupplierDTO, toSupplierDTOList } from './supplier.mapper.js';
import { AppError } from '../../shared/errors/AppError.js';

const handleValidationErrors = (req) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array().map((item) => item.msg).join(', ');
    throw new AppError(message, 422, 'VALIDATION_ERROR');
  }
};

export const supplierController = {
  create: async (req, res, next) => {
    try {
      handleValidationErrors(req);
      const data = await supplierService.create(req.body, req.user.userId);
      res.status(201).json({
        success: true,
        data: toSupplierDTO(data)
      });
    } catch (error) {
      next(error);
    }
  },

  getAll: async (req, res, next) => {
    try {
      handleValidationErrors(req);
      const result = await supplierService.getAll(req.query);
      res.status(200).json({
        success: true,
        data: {
          suppliers: toSupplierDTOList(result.suppliers),
          pagination: result.pagination
        }
      });
    } catch (error) {
      next(error);
    }
  },

  getById: async (req, res, next) => {
    try {
      const data = await supplierService.getById(req.params.id);
      res.status(200).json({
        success: true,
        data: toSupplierDTO(data)
      });
    } catch (error) {
      next(error);
    }
  },

  update: async (req, res, next) => {
    try {
      handleValidationErrors(req);
      const data = await supplierService.update(req.params.id, req.body, req.user.userId);
      res.status(200).json({
        success: true,
        data: toSupplierDTO(data)
      });
    } catch (error) {
      next(error);
    }
  },

  toggleStatus: async (req, res, next) => {
    try {
      handleValidationErrors(req);
      const data = await supplierService.toggleStatus(req.params.id, req.body.isActive, req.user.userId);
      res.status(200).json({
        success: true,
        data: toSupplierDTO(data)
      });
    } catch (error) {
      next(error);
    }
  },

  delete: async (req, res, next) => {
    try {
      await supplierService.delete(req.params.id, req.user.userId);
      res.status(200).json({
        success: true,
        data: null
      });
    } catch (error) {
      next(error);
    }
  },

  getExpiringLicenses: async (req, res, next) => {
    try {
      handleValidationErrors(req);
      const days = req.query.days || 30;
      const data = await supplierService.getExpiringLicenses(days);
      res.status(200).json({
        success: true,
        data: toSupplierDTOList(data)
      });
    } catch (error) {
      next(error);
    }
  },

  exportCSV: async (req, res, next) => {
    try {
      handleValidationErrors(req);
      const csvString = await supplierService.exportCSV(req.query);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=suppliers.csv');
      res.status(200).send(csvString);
    } catch (error) {
      next(error);
    }
  }
};
