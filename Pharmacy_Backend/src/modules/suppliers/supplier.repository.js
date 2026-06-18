import prisma from '../../config/prisma.js';

export const supplierRepository = {

  create: async (data) => {
    return prisma.supplier.create({ data });
  },

  findAll: async ({ search, isActive, sortBy = 'createdAt', sortOrder = 'desc', skip, take }) => {
    const where = { isDeleted: false };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { gstNumber: { contains: search, mode: 'insensitive' } },
        { drugLicenseNo: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const query = {
      where,
      orderBy: { [sortBy]: sortOrder }
    };

    if (skip !== undefined && take !== undefined) {
      query.skip = skip;
      query.take = take;
    }

    const [data, total] = await Promise.all([
      prisma.supplier.findMany(query),
      prisma.supplier.count({ where })
    ]);

    return { data, total };
  },

  findById: async (id) => {
    return prisma.supplier.findFirst({
      where: { id, isDeleted: false }
    });
  },

  findByCode: async (code) => {
    return prisma.supplier.findFirst({
      where: { code, isDeleted: false }
    });
  },

  findByGstNumber: async (gstNumber) => {
    return prisma.supplier.findFirst({
      where: { gstNumber, isDeleted: false }
    });
  },

  findByDrugLicenseNo: async (drugLicenseNo) => {
    return prisma.supplier.findFirst({
      where: { drugLicenseNo, isDeleted: false }
    });
  },

  update: async (id, data) => {
    return prisma.supplier.update({
      where: { id },
      data
    });
  },

  findExpiringLicenses: async (days) => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + days);

    return prisma.supplier.findMany({
      where: {
        isDeleted: false,
        isActive: true,
        drugLicenseExpiry: {
          lte: targetDate,
          gte: new Date()
        }
      },
      orderBy: { drugLicenseExpiry: 'asc' }
    });
  },

  countAll: async () => {
    return prisma.supplier.count({
      where: { isDeleted: false }
    });
  }
};
