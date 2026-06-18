import { supplierRepository } from './supplier.repository.js';
import { AppError } from '../../shared/errors/AppError.js';
import { SORT_FIELDS, SORT_ORDERS } from './supplier.constants.js';
import { toSupplierDTOList } from './supplier.mapper.js';

const validateUniqueness = async (data, excludeId = null) => {
  if (data.code) {
    const existing = await supplierRepository.findByCode(data.code);
    if (existing && existing.id !== excludeId) {
      throw new AppError('Supplier code already exists', 409, 'DUPLICATE_CODE');
    }
  }

  if (data.gstNumber) {
    const existing = await supplierRepository.findByGstNumber(data.gstNumber);
    if (existing && existing.id !== excludeId) {
      throw new AppError('GST Number already registered', 409, 'DUPLICATE_GST');
    }
  }

  if (data.drugLicenseNo) {
    const existing = await supplierRepository.findByDrugLicenseNo(data.drugLicenseNo);
    if (existing && existing.id !== excludeId) {
      throw new AppError('Drug License Number already registered', 409, 'DUPLICATE_DRUG_LICENSE');
    }
  }
};

const generateSupplierCode = async () => {
  const count = await supplierRepository.countAll();
  return `SUP-${String(count + 1).padStart(4, '0')}`;
};

export const supplierService = {
  create: async (data, userId) => {
    if (!data.code) {
      data.code = await generateSupplierCode();
    }
    await validateUniqueness(data);
    data.createdBy = userId;
    return supplierRepository.create(data);
  },

  getAll: async (params) => {
    const page = parseInt(params.page, 10) || 1;
    const limit = parseInt(params.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const sortBy = SORT_FIELDS.includes(params.sortBy) ? params.sortBy : 'createdAt';
    const sortOrder = SORT_ORDERS.includes(params.sortOrder) ? params.sortOrder : 'desc';

    let isActiveParsed = undefined;
    if (params.isActive === 'true' || params.isActive === true) isActiveParsed = true;
    if (params.isActive === 'false' || params.isActive === false) isActiveParsed = false;

    const { data, total } = await supplierRepository.findAll({
      search: params.search,
      isActive: isActiveParsed,
      sortBy,
      sortOrder,
      skip,
      take: limit
    });

    return {
      suppliers: data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    };
  },

  getById: async (id) => {
    const supplier = await supplierRepository.findById(id);
    if (!supplier) throw new AppError('Supplier not found', 404, 'NOT_FOUND');
    return supplier;
  },

  update: async (id, data, userId) => {
    const supplier = await supplierRepository.findById(id);
    if (!supplier) throw new AppError('Supplier not found', 404, 'NOT_FOUND');

    await validateUniqueness(data, id);
    data.updatedBy = userId;

    return supplierRepository.update(id, data);
  },

  toggleStatus: async (id, isActive, userId) => {
    const supplier = await supplierRepository.findById(id);
    if (!supplier) throw new AppError('Supplier not found', 404, 'NOT_FOUND');

    return supplierRepository.update(id, { isActive, updatedBy: userId });
  },

  delete: async (id, userId) => {
    const supplier = await supplierRepository.findById(id);
    if (!supplier) throw new AppError('Supplier not found', 404, 'NOT_FOUND');

    return supplierRepository.update(id, {
      isDeleted: true,
      isActive: false,
      updatedBy: userId
    });
  },

  getExpiringLicenses: async (days = 30) => {
    return supplierRepository.findExpiringLicenses(days);
  },

  exportCSV: async (params) => {
    let isActiveParsed = undefined;
    if (params.isActive === 'true' || params.isActive === true) isActiveParsed = true;
    if (params.isActive === 'false' || params.isActive === false) isActiveParsed = false;

    const { data } = await supplierRepository.findAll({
      search: params.search,
      isActive: isActiveParsed,
      sortBy: 'name',
      sortOrder: 'asc'
    });

    const dtos = toSupplierDTOList(data);

    if (dtos.length === 0) return 'No records found';

    const headers = ['Code', 'Name', 'Email', 'Phone', 'GST Number', 'Drug License', 'Expiry Status', 'Days Left'];
    const rows = dtos.map(s => [
      s.code,
      `"${s.name}"`,
      s.email || '',
      s.phone || '',
      s.gstNumber || '',
      s.drugLicenseNo || '',
      s.licenseExpiryStatus || '',
      s.licenseExpiryDaysLeft !== null ? s.licenseExpiryDaysLeft : ''
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }
};
