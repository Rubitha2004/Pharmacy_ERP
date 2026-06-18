export const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
export const SUP_CODE_REGEX = /^[A-Z0-9-]{2,20}$/;

export const GST_TYPES = {
  REGULAR: 'Regular',
  COMPOSITION: 'Composition',
  UNREGISTERED: 'Unregistered'
};

export const SORT_FIELDS = ['name', 'code', 'createdAt'];
export const SORT_ORDERS = ['asc', 'desc'];
