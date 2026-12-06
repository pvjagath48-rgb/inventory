import { Product, StockStatus } from '@/types/inventory';

export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)}Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)}L`;
    if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}k`;
    return `${sign}₹${Math.round(abs)}`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPdfCurrency(value: number): string {
  return `Rs. ${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getStockStatus(product: Pick<Product, 'stockQuantity' | 'minimumStock' | 'maximumStock'>): StockStatus {
  if (product.stockQuantity <= 0) return 'OUT_OF_STOCK';
  if (product.stockQuantity <= product.minimumStock) return 'LOW_STOCK';
  if (product.stockQuantity > product.maximumStock) return 'OVERSTOCKED';
  return 'HEALTHY';
}

export function getAvailableStock(product: Pick<Product, 'stockQuantity' | 'reservedQuantity'>): number {
  return Math.max(0, product.stockQuantity - product.reservedQuantity);
}

export function getStockStatusMeta(status: StockStatus) {
  switch (status) {
    case 'HEALTHY':
      return {
        label: 'Healthy Stock',
        short: 'HEALTHY',
        badgeClass: 'bg-[#00A86B]/15 text-[#00A86B] border-[#00A86B]/30',
        dotClass: 'bg-[#00A86B]',
        hex: '#00A86B',
      };
    case 'LOW_STOCK':
      return {
        label: 'Low Stock',
        short: 'LOW',
        badgeClass: 'bg-[#FFB800]/15 text-[#FFB800] border-[#FFB800]/35',
        dotClass: 'bg-[#FFB800]',
        hex: '#FFB800',
      };
    case 'OUT_OF_STOCK':
      return {
        label: 'Out of Stock',
        short: 'OUT',
        badgeClass: 'bg-[#FF3B5C]/15 text-[#FF3B5C] border-[#FF3B5C]/35',
        dotClass: 'bg-[#FF3B5C]',
        hex: '#FF3B5C',
      };
    case 'OVERSTOCKED':
      return {
        label: 'Overstocked',
        short: 'OVER',
        badgeClass: 'bg-[#B6FF00]/15 text-[#B6FF00] border-[#B6FF00]/35',
        dotClass: 'bg-[#B6FF00]',
        hex: '#B6FF00',
      };
  }
}
