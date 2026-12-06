import { Product, PurchaseOrder, SaleTransaction, Supplier } from '@/types/inventory';

/**
 * API-READY SERVICE LAYER FOR FUTURE JAVA / SPRING BOOT INTEGRATION
 * -----------------------------------------------------------------
 * Mirrors the REST endpoints defined in Spring Boot (/api/auth, /api/products,
 * /api/categories, /api/suppliers, /api/customers, /api/purchases, /api/sales,
 * /api/inventory). Currently backed by local demo execution; swap transport
 * implementation with fetch/axios client when connecting to Spring Boot.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  source: 'DEMO_STORE' | 'SPRING_BOOT_API';
}

function envelope<T>(data: T, message = 'Success'): ApiEnvelope<T> {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
    source: 'DEMO_STORE',
  };
}

export const nexusApiService = {
  endpoints: {
    auth: `${API_BASE_URL}/auth`,
    products: `${API_BASE_URL}/products`,
    categories: `${API_BASE_URL}/categories`,
    suppliers: `${API_BASE_URL}/suppliers`,
    customers: `${API_BASE_URL}/customers`,
    purchases: `${API_BASE_URL}/purchases`,
    sales: `${API_BASE_URL}/sales`,
    inventory: `${API_BASE_URL}/inventory`,
    reports: `${API_BASE_URL}/reports`,
  },

  async listProducts(products: Product[]): Promise<ApiEnvelope<Product[]>> {
    return envelope(products, 'Products fetched from demonstration layer');
  },

  async listSuppliers(suppliers: Supplier[]): Promise<ApiEnvelope<Supplier[]>> {
    return envelope(suppliers, 'Suppliers fetched from demonstration layer');
  },

  async listPurchaseOrders(orders: PurchaseOrder[]): Promise<ApiEnvelope<PurchaseOrder[]>> {
    return envelope(orders, 'Purchase orders fetched from demonstration layer');
  },

  async listSales(sales: SaleTransaction[]): Promise<ApiEnvelope<SaleTransaction[]>> {
    return envelope(sales, 'Sales transactions fetched from demonstration layer');
  },
};
