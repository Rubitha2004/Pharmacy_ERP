import { body, query } from 'express-validator';
import { GST_REGEX, INDIAN_PHONE_REGEX, SUP_CODE_REGEX, GST_TYPES } from './supplier.constants.js';

export const supplierValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('code')
    .optional()
    .trim()
    .toUpperCase()
    .matches(SUP_CODE_REGEX)
    .withMessage('Code must be 2-20 alphanumeric characters or hyphens'),

  body('email')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Must be a valid email'),

  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(INDIAN_PHONE_REGEX)
    .withMessage('Must be a valid 10-digit Indian phone number starting with 6-9'),

  body('secondaryPhone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(INDIAN_PHONE_REGEX)
    .withMessage('Must be a valid 10-digit Indian phone number'),

  body('gstNumber')
    .optional({ checkFalsy: true })
    .trim()
    .toUpperCase()
    .matches(GST_REGEX)
    .withMessage('Must be a valid GST Number format'),

  body('gstType')
    .optional({ checkFalsy: true })
    .isIn(Object.values(GST_TYPES))
    .withMessage(`GST Type must be one of: ${Object.values(GST_TYPES).join(', ')}`),

  body('drugLicenseExpiry')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Must be a valid ISO8601 date')
    .custom((val) => {
      const expiry = new Date(val);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (expiry < today) throw new Error('Expiry date cannot be in the past');
      return true;
    }),

  body('paymentTermsDays')
    .optional({ checkFalsy: true })
    .isInt({ min: 0, max: 365 })
    .withMessage('Payment terms must be between 0 and 365 days'),

  body('isActive').optional().isBoolean(),

  body('contactPerson').optional().trim().isString(),
  body('website').optional({ checkFalsy: true }).trim().isURL().withMessage('Must be a valid URL'),
  body('addressStreet').optional().trim().isString(),
  body('addressCity').optional().trim().isString(),
  body('addressState').optional().trim().isString(),
  body('addressPincode').optional().trim().isString(),
  body('drugLicenseNo').optional().trim().isString(),
  body('bankAccountName').optional().trim().isString(),
  body('bankAccountNumber').optional().trim().isString(),
  body('bankIfscCode').optional().trim().isString()
];

export const toggleStatusValidation = [
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean value')
];

export const queryParamsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1 }).toInt(),
  query('isActive').optional({ checkFalsy: true }).isBoolean(),
  query('days').optional().isInt({ min: 1 }).toInt()
];
