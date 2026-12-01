export const adminModules = {
  products: { title: "Medicines & Products", description: "Manage the medicine and product catalogue." },
  inventory: { title: "Inventory & Expiry", description: "Monitor stock availability and expiry dates." },
  orders: { title: "Orders", description: "Review and manage pharmacy orders." },
  invoices: { title: "Invoices", description: "Find invoice records for pharmacy orders." },
  customers: { title: "Customers", description: "Manage customer records and account information." },
  deliveries: { title: "Delivery Management", description: "Coordinate deliveries and delivery assignments." },
  "delivery-settings": { title: "Delivery Proof Settings", description: "Configure delivery confirmation requirements." },
  "service-areas": { title: "Service Areas", description: "Manage delivery coverage and service locations." },
  payments: { title: "Payments & Refunds", description: "Review payment and refund records." },
  coupons: { title: "Coupons & Offers", description: "Manage promotional offers and coupons." },
  reports: { title: "Reports", description: "Review pharmacy operations and reporting." },
  "audit-logs": { title: "Audit Logs", description: "Review administrative activity and changes." },
  settings: { title: "System Settings", description: "Manage shared pharmacy settings." },
  support: { title: "Customer Support", description: "Review customer support requests." },
} as const;

export function getAdminModule(name: string) {
  return Object.hasOwn(adminModules, name) ? adminModules[name as keyof typeof adminModules] : undefined;
}
