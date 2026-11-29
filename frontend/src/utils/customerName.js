export default function formatCustomerName(customer, fallback = '') {
  if (!customer || typeof customer !== 'object') return fallback;
  const full = [customer.firstName, customer.lastName].filter(Boolean).join(' ').trim();
  return full || customer.phoneNumber || fallback;
}
