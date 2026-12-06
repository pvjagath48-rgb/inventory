export type StockStatus = 'HEALTHY' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'OVERSTOCKED';

export type WarehouseZone = 'ZONE-A' | 'ZONE-B' | 'ZONE-C' | 'ZONE-D';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  accentColor: string;
  targetMargin: number;
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  gstNumber: string;
  status: 'ACTIVE' | 'PREFERRED' | 'ON_HOLD';
  rating: number;
  leadTimeDays: number;
  totalPurchaseValue: number;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  image: string;
  categoryId: string;
  categoryName: string;
  brand: string;
  barcode: string;
  purchasePrice: number;
  sellingPrice: number;
  stockQuantity: number;
  reservedQuantity: number;
  minimumStock: number;
  maximumStock: number;
  supplierId: string;
  supplierName: string;
  warehouse: WarehouseZone;
  rackCode: string;
  status: 'ACTIVE' | 'DISCONTINUED' | 'DRAFT';
  description: string;
  updatedAt: string;
}

export type MovementType =
  | 'PURCHASE_IN'
  | 'SALE_OUT'
  | 'ADJUSTMENT_ADD'
  | 'ADJUSTMENT_REDUCE'
  | 'TRANSFER'
  | 'DAMAGED';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: MovementType;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  fromWarehouse?: WarehouseZone;
  toWarehouse?: WarehouseZone;
  reference: string;
  reason: string;
  performedBy: string;
  timestamp: string;
}

export interface Customer {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone: string;
  address: string;
  tier: 'APEX' | 'PRIME' | 'STANDARD';
  totalSpent: number;
  ordersCount: number;
  lastOrderDate: string;
  joinedAt: string;
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  orderDate: string;
  expectedDelivery: string;
  paymentStatus: 'PAID' | 'PENDING' | 'PARTIAL';
  deliveryStatus: 'DELIVERED' | 'IN_TRANSIT' | 'PROCESSING' | 'DELAYED';
  notes?: string;
}

export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'BANK_TRANSFER';

export interface SaleLineItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface SaleTransaction {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  items: SaleLineItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  status: 'COMPLETED' | 'REFUNDED';
  createdAt: string;
  cashier: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'OPERATIONS_DIRECTOR' | 'STAFF';
  avatarInitials: string;
  facility: string;
}

export interface ThemePreferences {
  glowIntensity: 'subtle' | 'balanced' | 'hyper';
  customCursor: boolean;
  reducedMotion: boolean;
  compactTables: boolean;
}
