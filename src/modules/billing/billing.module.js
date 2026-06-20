import prisma from '../../config/prisma.js';
import { AppError } from '../../shared/errors/AppError.js';

// ─── BILLING MODULE ───────────────────────────────────────────────────────────

const billRepo = {
  create: async (data) => {
    const { items, ...rest } = data;
    return prisma.bill.create({
      data: { ...rest, items: { create: items || [] } },
      include: { items: true, customer: true }
    });
  },
  findAll: async ({ status, search, customerId } = {}) => {
    const where = { isDeleted: false };
    if (status) where.paymentStatus = status;
    if (customerId) where.customerId = parseInt(customerId);
    if (search) where.OR = [{ patientName: { contains: search, mode: 'insensitive' } }];
    return prisma.bill.findMany({
      where, include: { items: true, customer: true, transactions: true },
      orderBy: { createdAt: 'desc' }, take: 200
    });
  },
  findById: async (id) => prisma.bill.findFirst({
    where: { id, isDeleted: false },
    include: { items: true, customer: true, transactions: true }
  }),
  update: async (id, data) => prisma.bill.update({ where: { id }, data }),
  createPayment: async (data) => prisma.paymentTransaction.create({ data }),

  // Cash Register
  getOpenRegister: async () => prisma.cashRegister.findFirst({ where: { status: 'Open' }, orderBy: { createdAt: 'desc' } }),
  createRegister: async (data) => prisma.cashRegister.create({ data }),
  closeRegister: async (id, data) => prisma.cashRegister.update({ where: { id }, data }),
  getRegisters: async () => prisma.cashRegister.findMany({ orderBy: { createdAt: 'desc' }, take: 30 })
};

export const billingController = {
  getAllBills: async (req, res, next) => {
    try { const d = await billRepo.findAll(req.query); res.json({ success: true, data: d }); } catch (e) { next(e); }
  },
  getBillById: async (req, res, next) => {
    try {
      const b = await billRepo.findById(req.params.id);
      if (!b) return next(new AppError('Bill not found', 404, 'NOT_FOUND'));
      res.json({ success: true, data: b });
    } catch (e) { next(e); }
  },
  createBill: async (req, res, next) => {
    try { const d = await billRepo.create(req.body); res.status(201).json({ success: true, data: d }); } catch (e) { next(e); }
  },
  updateBill: async (req, res, next) => {
    try {
      const b = await billRepo.findById(req.params.id);
      if (!b) return next(new AppError('Bill not found', 404, 'NOT_FOUND'));
      const d = await billRepo.update(req.params.id, req.body);
      res.json({ success: true, data: d });
    } catch (e) { next(e); }
  },
  addPayment: async (req, res, next) => {
    try {
      const { billId, ...paymentData } = req.body;
      const pmt = await billRepo.createPayment({ ...paymentData, billId });
      // Mark bill as paid
      await billRepo.update(billId, { paymentStatus: 'Paid' });
      res.status(201).json({ success: true, data: pmt });
    } catch (e) { next(e); }
  },

  // Cash Register
  getRegisters: async (req, res, next) => {
    try { const d = await billRepo.getRegisters(); res.json({ success: true, data: d }); } catch (e) { next(e); }
  },
  openRegister: async (req, res, next) => {
    try {
      const existing = await billRepo.getOpenRegister();
      if (existing) return res.json({ success: true, data: existing, message: 'Register already open' });
      const r = await billRepo.createRegister(req.body);
      res.status(201).json({ success: true, data: r });
    } catch (e) { next(e); }
  },
  closeRegister: async (req, res, next) => {
    try {
      const r = await billRepo.closeRegister(parseInt(req.params.id), { ...req.body, status: 'Closed' });
      res.json({ success: true, data: r });
    } catch (e) { next(e); }
  }
};
