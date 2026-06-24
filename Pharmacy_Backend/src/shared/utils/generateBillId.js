import prisma from '../../config/prisma.js';

/**
 * Generates a sequential, date-stamped bill ID in the backend.
 * Format: BILL-YYYYMMDD-NNNN  (e.g. BILL-20260622-0003)
 *
 * Why backend-generated?
 *  - Frontend Math.random() IDs have collision risk under concurrent cashiers.
 *  - Accepting frontend IDs lets attackers overwrite existing bills by guessing IDs.
 *  - Sequential IDs make the billing ledger easy to audit and sort.
 */
export const generateBillId = async () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, ''); // "20260622"

  // Count bills created today (from midnight local time)
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const count = await prisma.bill.count({
    where: {
      createdAt: { gte: startOfDay },
      isDeleted: false
    }
  });

  const seq = String(count + 1).padStart(4, '0'); // 0001, 0002 …
  return `BILL-${dateStr}-${seq}`;
};
