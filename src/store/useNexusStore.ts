import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AppNotification,
  Category,
  Customer,
  MovementType,
  Product,
  PurchaseOrder,
  SaleTransaction,
  StockMovement,
  Supplier,
  ThemePreferences,
  UserProfile,
  WarehouseZone,
} from '@/types/inventory';
import {
  DEMO_CATEGORIES,
  DEMO_CUSTOMERS,
  DEMO_MOVEMENTS,
  DEMO_NOTIFICATIONS,
  DEMO_PRODUCTS,
  DEMO_PURCHASE_ORDERS,
  DEMO_SALES,
  DEMO_SUPPLIERS,
} from '@/data/demoData';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}

interface NexusState {
  // Auth & Intro
  isAuthenticated: boolean;
  introSeen: boolean;
  user: UserProfile | null;
  rememberMe: boolean;

  // Theme & UI
  theme: ThemePreferences;
  toasts: ToastItem[];
  commandPaletteOpen: boolean;

  // Domain Data
  categories: Category[];
  products: Product[];
  suppliers: Supplier[];
  customers: Customer[];
  purchaseOrders: PurchaseOrder[];
  sales: SaleTransaction[];
  movements: StockMovement[];
  notifications: AppNotification[];

  // Auth Actions
  login: (email: string, remember: boolean) => void;
  logout: () => void;
  markIntroSeen: () => void;
  replayIntro: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  // UI Actions
  setCommandPaletteOpen: (open: boolean) => void;
  updateTheme: (updates: Partial<ThemePreferences>) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Product CRUD
  addProduct: (input: Omit<Product, 'id' | 'updatedAt' | 'categoryName' | 'supplierName'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Category CRUD
  addCategory: (input: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => boolean;

  // Inventory Operations
  adjustStock: (params: {
    productId: string;
    type: Extract<MovementType, 'ADJUSTMENT_ADD' | 'ADJUSTMENT_REDUCE' | 'DAMAGED'>;
    quantity: number;
    reason: string;
    reference?: string;
  }) => void;
  transferStock: (params: {
    productId: string;
    toWarehouse: WarehouseZone;
    toRackCode: string;
    quantity: number;
    reason: string;
  }) => void;

  // Supplier CRUD
  addSupplier: (input: Omit<Supplier, 'id' | 'createdAt' | 'totalPurchaseValue'>) => void;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  // Customer CRUD
  addCustomer: (input: Omit<Customer, 'id' | 'totalSpent' | 'ordersCount' | 'lastOrderDate' | 'joinedAt'>) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  // Purchase Orders
  createPurchaseOrder: (
    order: Omit<PurchaseOrder, 'id' | 'orderNumber' | 'orderDate' | 'supplierName'>
  ) => PurchaseOrder;
  updatePurchaseOrderStatus: (
    id: string,
    updates: Partial<Pick<PurchaseOrder, 'deliveryStatus' | 'paymentStatus'>>
  ) => void;

  // POS / Sales
  createSale: (
    sale: Omit<SaleTransaction, 'id' | 'invoiceNumber' | 'createdAt' | 'customerName' | 'cashier' | 'status'>
  ) => SaleTransaction;

  // Reset Demo
  resetDemoData: () => void;
}

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export const useNexusStore = create<NexusState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      introSeen: false,
      user: null,
      rememberMe: true,

      theme: {
        glowIntensity: 'balanced',
        customCursor: true,
        reducedMotion: false,
        compactTables: false,
      },
      toasts: [],
      commandPaletteOpen: false,

      categories: DEMO_CATEGORIES,
      products: DEMO_PRODUCTS,
      suppliers: DEMO_SUPPLIERS,
      customers: DEMO_CUSTOMERS,
      purchaseOrders: DEMO_PURCHASE_ORDERS,
      sales: DEMO_SALES,
      movements: DEMO_MOVEMENTS,
      notifications: DEMO_NOTIFICATIONS,

      login: (email, remember) => {
        const displayName = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Elena Vance';
        set({
          isAuthenticated: true,
          rememberMe: remember,
          user: {
            id: 'usr-001',
            name: displayName === 'Admin' ? 'Elena Vance' : displayName,
            email,
            role: 'OPERATIONS_DIRECTOR',
            avatarInitials: displayName.slice(0, 2).toUpperCase() || 'EV',
            facility: 'NEXUS-HQ // ZURICH BAY 01',
          },
        });
      },

      logout: () => set({ isAuthenticated: false, user: null }),

      markIntroSeen: () => set({ introSeen: true }),
      replayIntro: () => set({ introSeen: false }),

      updateProfile: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

      updateTheme: (updates) =>
        set((state) => ({
          theme: { ...state.theme, ...updates },
        })),

      pushToast: (toast) => {
        const id = uid('toast');
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { ...toast, id }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 4200);
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      addProduct: (input) => {
        const state = get();
        const cat = state.categories.find((c) => c.id === input.categoryId);
        const sup = state.suppliers.find((s) => s.id === input.supplierId);
        const product: Product = {
          ...input,
          id: uid('prod'),
          categoryName: cat?.name ?? 'Uncategorized',
          supplierName: sup?.name ?? 'Direct Vendor',
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ products: [product, ...s.products] }));
        return product;
      },

      updateProduct: (id, updates) =>
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== id) return p;
            const categoryId = updates.categoryId ?? p.categoryId;
            const supplierId = updates.supplierId ?? p.supplierId;
            const cat = state.categories.find((c) => c.id === categoryId);
            const sup = state.suppliers.find((s) => s.id === supplierId);
            return {
              ...p,
              ...updates,
              categoryName: cat?.name ?? p.categoryName,
              supplierName: sup?.name ?? p.supplierName,
              updatedAt: new Date().toISOString(),
            };
          }),
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),

      addCategory: (input) =>
        set((state) => ({
          categories: [...state.categories, { ...input, id: uid('cat') }],
        })),

      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...updates } : c)),
          products: state.products.map((p) =>
            p.categoryId === id && updates.name ? { ...p, categoryName: updates.name } : p
          ),
        })),

      deleteCategory: (id) => {
        const inUse = get().products.some((p) => p.categoryId === id);
        if (inUse) return false;
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
        return true;
      },

      adjustStock: ({ productId, type, quantity, reason, reference }) => {
        const state = get();
        const product = state.products.find((p) => p.id === productId);
        if (!product || quantity <= 0) return;

        const delta = type === 'ADJUSTMENT_ADD' ? quantity : -Math.min(quantity, product.stockQuantity);
        const newStock = Math.max(0, product.stockQuantity + delta);

        const movement: StockMovement = {
          id: uid('mov'),
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          type,
          quantityDelta: delta,
          previousStock: product.stockQuantity,
          newStock,
          fromWarehouse: delta < 0 ? product.warehouse : undefined,
          toWarehouse: delta > 0 ? product.warehouse : undefined,
          reference: reference || `ADJ-${String(Date.now()).slice(-4)}`,
          reason,
          performedBy: state.user?.name ?? 'Elena Vance',
          timestamp: new Date().toISOString(),
        };

        set((s) => ({
          products: s.products.map((p) =>
            p.id === productId ? { ...p, stockQuantity: newStock, updatedAt: new Date().toISOString() } : p
          ),
          movements: [movement, ...s.movements],
        }));
      },

      transferStock: ({ productId, toWarehouse, toRackCode, quantity, reason }) => {
        const state = get();
        const product = state.products.find((p) => p.id === productId);
        if (!product || quantity <= 0) return;

        const movement: StockMovement = {
          id: uid('mov'),
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          type: 'TRANSFER',
          quantityDelta: quantity,
          previousStock: product.stockQuantity,
          newStock: product.stockQuantity,
          fromWarehouse: product.warehouse,
          toWarehouse,
          reference: `TR-${String(Date.now()).slice(-4)}`,
          reason: `${reason} (${product.rackCode} → ${toRackCode})`,
          performedBy: state.user?.name ?? 'Elena Vance',
          timestamp: new Date().toISOString(),
        };

        set((s) => ({
          products: s.products.map((p) =>
            p.id === productId
              ? { ...p, warehouse: toWarehouse, rackCode: toRackCode, updatedAt: new Date().toISOString() }
              : p
          ),
          movements: [movement, ...s.movements],
        }));
      },

      addSupplier: (input) =>
        set((state) => ({
          suppliers: [
            {
              ...input,
              id: uid('sup'),
              totalPurchaseValue: 0,
              createdAt: new Date().toISOString(),
            },
            ...state.suppliers,
          ],
        })),

      updateSupplier: (id, updates) =>
        set((state) => ({
          suppliers: state.suppliers.map((sup) => (sup.id === id ? { ...sup, ...updates } : sup)),
        })),

      deleteSupplier: (id) =>
        set((state) => ({
          suppliers: state.suppliers.filter((sup) => sup.id !== id),
        })),

      addCustomer: (input) =>
        set((state) => ({
          customers: [
            {
              ...input,
              id: uid('cust'),
              totalSpent: 0,
              ordersCount: 0,
              lastOrderDate: new Date().toISOString(),
              joinedAt: new Date().toISOString(),
            },
            ...state.customers,
          ],
        })),

      updateCustomer: (id, updates) =>
        set((state) => ({
          customers: state.customers.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),

      deleteCustomer: (id) =>
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        })),

      createPurchaseOrder: (orderInput) => {
        const state = get();
        const sup = state.suppliers.find((s) => s.id === orderInput.supplierId);
        const orderNumber = `PO-2026-${4100 + state.purchaseOrders.length}`;
        const newOrder: PurchaseOrder = {
          ...orderInput,
          id: uid('po'),
          orderNumber,
          supplierName: sup?.name ?? 'Supplier',
          orderDate: new Date().toISOString(),
        };

        const newMovements: StockMovement[] = [];
        let updatedProducts = [...state.products];

        if (newOrder.deliveryStatus === 'DELIVERED') {
          newOrder.items.forEach((item) => {
            updatedProducts = updatedProducts.map((p) => {
              if (p.id !== item.productId) return p;
              const nextStock = p.stockQuantity + item.quantity;
              newMovements.push({
                id: uid('mov'),
                productId: p.id,
                productName: p.name,
                sku: p.sku,
                type: 'PURCHASE_IN',
                quantityDelta: item.quantity,
                previousStock: p.stockQuantity,
                newStock: nextStock,
                toWarehouse: p.warehouse,
                reference: orderNumber,
                reason: `PO received from ${newOrder.supplierName}`,
                performedBy: state.user?.name ?? 'Elena Vance',
                timestamp: new Date().toISOString(),
              });
              return { ...p, stockQuantity: nextStock, updatedAt: new Date().toISOString() };
            });
          });
        }

        set((s) => ({
          purchaseOrders: [newOrder, ...s.purchaseOrders],
          products: updatedProducts,
          movements: [...newMovements, ...s.movements],
          suppliers: s.suppliers.map((sp) =>
            sp.id === newOrder.supplierId
              ? { ...sp, totalPurchaseValue: sp.totalPurchaseValue + newOrder.grandTotal }
              : sp
          ),
        }));

        return newOrder;
      },

      updatePurchaseOrderStatus: (id, updates) => {
        const state = get();
        const existing = state.purchaseOrders.find((po) => po.id === id);
        if (!existing) return;

        const becameDelivered =
          existing.deliveryStatus !== 'DELIVERED' && updates.deliveryStatus === 'DELIVERED';

        let updatedProducts = [...state.products];
        const newMovements: StockMovement[] = [];

        if (becameDelivered) {
          existing.items.forEach((item) => {
            updatedProducts = updatedProducts.map((p) => {
              if (p.id !== item.productId) return p;
              const nextStock = p.stockQuantity + item.quantity;
              newMovements.push({
                id: uid('mov'),
                productId: p.id,
                productName: p.name,
                sku: p.sku,
                type: 'PURCHASE_IN',
                quantityDelta: item.quantity,
                previousStock: p.stockQuantity,
                newStock: nextStock,
                toWarehouse: p.warehouse,
                reference: existing.orderNumber,
                reason: `PO delivered by ${existing.supplierName}`,
                performedBy: state.user?.name ?? 'Elena Vance',
                timestamp: new Date().toISOString(),
              });
              return { ...p, stockQuantity: nextStock, updatedAt: new Date().toISOString() };
            });
          });
        }

        set((s) => ({
          purchaseOrders: s.purchaseOrders.map((po) => (po.id === id ? { ...po, ...updates } : po)),
          products: updatedProducts,
          movements: [...newMovements, ...s.movements],
        }));
      },

      createSale: (saleInput) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === saleInput.customerId);
        const invoiceNumber = `NX-INV-${9001 + state.sales.length}`;
        const newSale: SaleTransaction = {
          ...saleInput,
          id: uid('sale'),
          invoiceNumber,
          customerName: customer?.name ?? 'Walk-in Client',
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
          cashier: state.user?.name ?? 'Elena Vance',
        };

        const newMovements: StockMovement[] = [];
        const updatedProducts = state.products.map((p) => {
          const line = newSale.items.find((i) => i.productId === p.id);
          if (!line) return p;
          const nextStock = Math.max(0, p.stockQuantity - line.quantity);
          newMovements.push({
            id: uid('mov'),
            productId: p.id,
            productName: p.name,
            sku: p.sku,
            type: 'SALE_OUT',
            quantityDelta: -line.quantity,
            previousStock: p.stockQuantity,
            newStock: nextStock,
            fromWarehouse: p.warehouse,
            reference: invoiceNumber,
            reason: `POS sale to ${newSale.customerName}`,
            performedBy: state.user?.name ?? 'Elena Vance',
            timestamp: new Date().toISOString(),
          });
          return { ...p, stockQuantity: nextStock, updatedAt: new Date().toISOString() };
        });

        set((s) => ({
          sales: [newSale, ...s.sales],
          products: updatedProducts,
          movements: [...newMovements, ...s.movements],
          customers: s.customers.map((c) =>
            c.id === newSale.customerId
              ? {
                  ...c,
                  totalSpent: c.totalSpent + newSale.grandTotal,
                  ordersCount: c.ordersCount + 1,
                  lastOrderDate: newSale.createdAt,
                }
              : c
          ),
        }));

        return newSale;
      },

      resetDemoData: () =>
        set({
          categories: DEMO_CATEGORIES,
          products: DEMO_PRODUCTS,
          suppliers: DEMO_SUPPLIERS,
          customers: DEMO_CUSTOMERS,
          purchaseOrders: DEMO_PURCHASE_ORDERS,
          sales: DEMO_SALES,
          movements: DEMO_MOVEMENTS,
          notifications: DEMO_NOTIFICATIONS,
        }),
    }),
    {
      name: 'nexus-inventory-demo-v1',
      partialize: (state) => ({
        isAuthenticated: state.rememberMe ? state.isAuthenticated : false,
        introSeen: state.introSeen,
        user: state.rememberMe ? state.user : null,
        rememberMe: state.rememberMe,
        theme: state.theme,
        categories: state.categories,
        products: state.products,
        suppliers: state.suppliers,
        customers: state.customers,
        purchaseOrders: state.purchaseOrders,
        sales: state.sales,
        movements: state.movements,
        notifications: state.notifications,
      }),
    }
  )
);
