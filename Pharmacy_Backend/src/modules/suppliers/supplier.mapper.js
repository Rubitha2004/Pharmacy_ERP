/**
 * Formats a supplier Prisma object into a public API DTO.
 * Removes sensitive/internal fields like 'isDeleted'.
 * Computes license status properties.
 */
export const toSupplierDTO = (supplier) => {
  if (!supplier) return null;

  const { isDeleted, ...dto } = supplier;

  if (dto.drugLicenseExpiry) {
    dto.drugLicenseExpiry = dto.drugLicenseExpiry.toISOString();

    const now = new Date();
    const expiry = new Date(dto.drugLicenseExpiry);
    const diffTime = expiry - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    dto.licenseExpiryDaysLeft = diffDays;

    if (diffDays < 0) {
      dto.licenseExpiryStatus = 'expired';
    } else if (diffDays <= 30) {
      dto.licenseExpiryStatus = 'expiring_soon';
    } else {
      dto.licenseExpiryStatus = 'valid';
    }
  } else {
    dto.licenseExpiryDaysLeft = null;
    dto.licenseExpiryStatus = null;
  }

  return dto;
};

/**
 * Formats an array of suppliers into DTOs
 */
export const toSupplierDTOList = (suppliers) => {
  return suppliers.map(toSupplierDTO);
};
