import {
  AppNotification,
  Category,
  Customer,
  Product,
  PurchaseOrder,
  SaleTransaction,
  StockMovement,
  Supplier,
  WarehouseZone,
} from '@/types/inventory';
import { createProductArtwork } from '@/assets/productArtwork';

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Compute & Neural Cores',
    slug: 'compute-neural-cores',
    description: 'High-density edge AI accelerators, blade modules, and tensor processing units.',
    accentColor: '#B6FF00',
    targetMargin: 34,
  },
  {
    id: 'cat-2',
    name: 'Optics & LiDAR Arrays',
    slug: 'optics-lidar-arrays',
    description: 'Precision solid-state LiDAR, thermal cameras, and sapphire sensor lenses.',
    accentColor: '#00A86B',
    targetMargin: 41,
  },
  {
    id: 'cat-3',
    name: 'Carbon Structural Kits',
    slug: 'carbon-structural-kits',
    description: 'Autoclave carbon-fiber enclosures, monocoque chassis, and CNC brackets.',
    accentColor: '#C0C0C0',
    targetMargin: 38,
  },
  {
    id: 'cat-4',
    name: 'Telemetry & Displays',
    slug: 'telemetry-displays',
    description: 'Micro-OLED cockpit displays, tactile HUD controllers, and rack monitors.',
    accentColor: '#B6FF00',
    targetMargin: 32,
  },
  {
    id: 'cat-5',
    name: 'Solid-State Power Cells',
    slug: 'solid-state-power-cells',
    description: 'High-discharge lithium-ceramic packs, smart BMS units, and PDU rails.',
    accentColor: '#00A86B',
    targetMargin: 29,
  },
  {
    id: 'cat-6',
    name: 'Autonomous Mobility',
    slug: 'autonomous-mobility',
    description: 'Brushless torque actuators, warehouse AMR drivetrains, and servo hubs.',
    accentColor: '#B6FF00',
    targetMargin: 36,
  },
  {
    id: 'cat-7',
    name: 'Cryo Thermal Systems',
    slug: 'cryo-thermal-systems',
    description: 'Vapor-chamber manifolds, liquid-metal cold plates, and micro-turbines.',
    accentColor: '#00A86B',
    targetMargin: 35,
  },
  {
    id: 'cat-8',
    name: 'Acoustic & RF Modules',
    slug: 'acoustic-rf-modules',
    description: 'Ultra-wideband transceivers, encrypted mesh radios, and studio drivers.',
    accentColor: '#C0C0C0',
    targetMargin: 44,
  },
];

export const DEMO_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Aurelia Dynamics',
    company: 'Aurelia Precision GmbH',
    contactPerson: 'Lukas Lindqvist',
    email: 'l.lindqvist@aurelia-precision.de',
    phone: '+49 89 4120 9910',
    address: 'Munich Tech Park, Sector 4, Germany',
    gstNumber: 'DE298441092',
    status: 'PREFERRED',
    rating: 4.9,
    leadTimeDays: 5,
    totalPurchaseValue: 482400,
    createdAt: '2025-02-14T09:00:00Z',
  },
  {
    id: 'sup-2',
    name: 'Kurogane Carbon',
    company: 'Kurogane Composites KK',
    contactPerson: 'Kenji Takahashi',
    email: 'ktakahashi@kurogane.jp',
    phone: '+81 3 5510 8842',
    address: 'Shinagawa Industrial Bay, Tokyo, Japan',
    gstNumber: 'JP884120934',
    status: 'PREFERRED',
    rating: 4.8,
    leadTimeDays: 7,
    totalPurchaseValue: 391800,
    createdAt: '2025-03-01T10:30:00Z',
  },
  {
    id: 'sup-3',
    name: 'Veloce Photonics',
    company: 'Veloce Ottica S.r.l.',
    contactPerson: 'Elena Bellini',
    email: 'elena@velocephotonics.it',
    phone: '+39 051 892 4401',
    address: 'Via Emilia 48, Modena, Italy',
    gstNumber: 'IT03928174651',
    status: 'PREFERRED',
    rating: 4.9,
    leadTimeDays: 6,
    totalPurchaseValue: 318200,
    createdAt: '2025-03-19T12:15:00Z',
  },
  {
    id: 'sup-4',
    name: 'Helios Cellworks',
    company: 'Helios Energy Systems Inc.',
    contactPerson: 'Marcus Vance',
    email: 'mvance@helioscells.com',
    phone: '+1 512 884 3102',
    address: '420 Gigafactory Blvd, Austin, TX',
    gstNumber: 'US94-3328190',
    status: 'ACTIVE',
    rating: 4.6,
    leadTimeDays: 9,
    totalPurchaseValue: 274500,
    createdAt: '2025-04-08T08:45:00Z',
  },
  {
    id: 'sup-5',
    name: 'Nordic CryoLabs',
    company: 'Nordic Thermal AB',
    contactPerson: 'Freja Holm',
    email: 'freja@nordiccryo.se',
    phone: '+46 8 501 2290',
    address: 'Kista Science Tower, Stockholm, Sweden',
    gstNumber: 'SE559102839101',
    status: 'ACTIVE',
    rating: 4.7,
    leadTimeDays: 8,
    totalPurchaseValue: 209600,
    createdAt: '2025-05-12T14:20:00Z',
  },
  {
    id: 'sup-6',
    name: 'Apex Silicon Foundry',
    company: 'Apex Microelectronics Ltd.',
    contactPerson: 'Wei Chen',
    email: 'wchen@apexfoundry.tw',
    phone: '+886 2 8751 4400',
    address: 'Hsinchu Science Park, Taiwan',
    gstNumber: 'TW54019283',
    status: 'PREFERRED',
    rating: 4.9,
    leadTimeDays: 10,
    totalPurchaseValue: 540900,
    createdAt: '2025-01-22T07:10:00Z',
  },
  {
    id: 'sup-7',
    name: 'Silverline Actuators',
    company: 'Silverline Motion UK',
    contactPerson: 'Oliver Norris',
    email: 'o.norris@silverlinemotion.co.uk',
    phone: '+44 1908 774210',
    address: 'Silverstone Technology Park, UK',
    gstNumber: 'GB882910442',
    status: 'ACTIVE',
    rating: 4.7,
    leadTimeDays: 5,
    totalPurchaseValue: 263400,
    createdAt: '2025-06-02T11:00:00Z',
  },
  {
    id: 'sup-8',
    name: 'Zenith RF Foundry',
    company: 'Zenith Wireless Corp.',
    contactPerson: 'Nadia Al-Mansoor',
    email: 'nadia@zenithrf.ae',
    phone: '+971 4 391 8820',
    address: 'Dubai Silicon Oasis, UAE',
    gstNumber: 'AE100492817300003',
    status: 'ACTIVE',
    rating: 4.5,
    leadTimeDays: 7,
    totalPurchaseValue: 184900,
    createdAt: '2025-07-11T09:30:00Z',
  },
  {
    id: 'sup-9',
    name: 'obsidian Display Co.',
    company: 'Obsidian OLED Korea',
    contactPerson: 'Jisoo Park',
    email: 'jpark@obsidianoled.kr',
    phone: '+82 2 6004 9912',
    address: 'Pangyo Techno Valley, Seongnam, Korea',
    gstNumber: 'KR1298840291',
    status: 'ACTIVE',
    rating: 4.8,
    leadTimeDays: 6,
    totalPurchaseValue: 298700,
    createdAt: '2025-08-05T16:00:00Z',
  },
  {
    id: 'sup-10',
    name: 'Vanguard Alloys',
    company: 'Vanguard Titanium SA',
    contactPerson: 'Mateo Rossi',
    email: 'm.rossi@vanguardalloys.ch',
    phone: '+41 44 580 3319',
    address: 'Bahnhofstrasse 92, Zurich, Switzerland',
    gstNumber: 'CHE-392.819.440',
    status: 'ON_HOLD',
    rating: 4.1,
    leadTimeDays: 14,
    totalPurchaseValue: 129300,
    createdAt: '2025-09-18T10:00:00Z',
  },
];

const PRODUCT_SEEDS: Array<{
  name: string;
  brand: string;
  categoryId: string;
  supplierId: string;
  purchasePrice: number;
  sellingPrice: number;
  stockQuantity: number;
  reservedQuantity: number;
  minimumStock: number;
  maximumStock: number;
  warehouse: WarehouseZone;
  rackCode: string;
}> = [
  // Zone A - Compute & Telemetry (10 items)
  { name: 'NX-900 Tensor Blade Core', brand: 'APEX SILICON', categoryId: 'cat-1', supplierId: 'sup-6', purchasePrice: 1850, sellingPrice: 2690, stockQuantity: 42, reservedQuantity: 6, minimumStock: 12, maximumStock: 80, warehouse: 'ZONE-A', rackCode: 'A1-01' },
  { name: 'Quantum Neural Accelerator Q4', brand: 'APEX SILICON', categoryId: 'cat-1', supplierId: 'sup-6', purchasePrice: 2400, sellingPrice: 3490, stockQuantity: 8, reservedQuantity: 3, minimumStock: 10, maximumStock: 50, warehouse: 'ZONE-A', rackCode: 'A1-02' },
  { name: 'Vortex Edge Compute Node', brand: 'AURELIA', categoryId: 'cat-1', supplierId: 'sup-1', purchasePrice: 980, sellingPrice: 1450, stockQuantity: 64, reservedQuantity: 10, minimumStock: 15, maximumStock: 100, warehouse: 'ZONE-A', rackCode: 'A1-03' },
  { name: 'Helix Dual-SoC Inference Rig', brand: 'APEX SILICON', categoryId: 'cat-1', supplierId: 'sup-6', purchasePrice: 3100, sellingPrice: 4450, stockQuantity: 0, reservedQuantity: 0, minimumStock: 8, maximumStock: 40, warehouse: 'ZONE-A', rackCode: 'A2-01' },
  { name: 'Synapse PCIe Matrix Card', brand: 'AURELIA', categoryId: 'cat-1', supplierId: 'sup-1', purchasePrice: 740, sellingPrice: 1120, stockQuantity: 135, reservedQuantity: 12, minimumStock: 20, maximumStock: 110, warehouse: 'ZONE-A', rackCode: 'A2-02' },
  { name: 'Obsidian 4K Micro-OLED HUD', brand: 'OBSIDIAN', categoryId: 'cat-4', supplierId: 'sup-9', purchasePrice: 890, sellingPrice: 1340, stockQuantity: 37, reservedQuantity: 5, minimumStock: 12, maximumStock: 75, warehouse: 'ZONE-A', rackCode: 'A2-03' },
  { name: 'Apex Curved Telemetry Console', brand: 'OBSIDIAN', categoryId: 'cat-4', supplierId: 'sup-9', purchasePrice: 1420, sellingPrice: 2090, stockQuantity: 7, reservedQuantity: 2, minimumStock: 10, maximumStock: 45, warehouse: 'ZONE-A', rackCode: 'A3-01' },
  { name: 'Tactile Rotary Command Deck', brand: 'AURELIA', categoryId: 'cat-4', supplierId: 'sup-1', purchasePrice: 410, sellingPrice: 640, stockQuantity: 92, reservedQuantity: 8, minimumStock: 18, maximumStock: 120, warehouse: 'ZONE-A', rackCode: 'A3-02' },
  { name: 'Chrono-Sync Rack Monitor 19"', brand: 'OBSIDIAN', categoryId: 'cat-4', supplierId: 'sup-9', purchasePrice: 670, sellingPrice: 990, stockQuantity: 29, reservedQuantity: 4, minimumStock: 10, maximumStock: 60, warehouse: 'ZONE-A', rackCode: 'A3-03' },
  { name: 'Spectra Glass Touch Bezel', brand: 'OBSIDIAN', categoryId: 'cat-4', supplierId: 'sup-9', purchasePrice: 320, sellingPrice: 495, stockQuantity: 148, reservedQuantity: 14, minimumStock: 25, maximumStock: 120, warehouse: 'ZONE-A', rackCode: 'A3-04' },

  // Zone B - Optics & RF (10 items)
  { name: 'Veloce Solid-State LiDAR 360', brand: 'VELOCE', categoryId: 'cat-2', supplierId: 'sup-3', purchasePrice: 1620, sellingPrice: 2490, stockQuantity: 31, reservedQuantity: 4, minimumStock: 10, maximumStock: 65, warehouse: 'ZONE-B', rackCode: 'B1-01' },
  { name: 'Sapphire Thermal Array MkII', brand: 'VELOCE', categoryId: 'cat-2', supplierId: 'sup-3', purchasePrice: 1280, sellingPrice: 1950, stockQuantity: 6, reservedQuantity: 2, minimumStock: 10, maximumStock: 50, warehouse: 'ZONE-B', rackCode: 'B1-02' },
  { name: 'Prism High-Speed Optical Gate', brand: 'VELOCE', categoryId: 'cat-2', supplierId: 'sup-3', purchasePrice: 540, sellingPrice: 860, stockQuantity: 74, reservedQuantity: 9, minimumStock: 15, maximumStock: 95, warehouse: 'ZONE-B', rackCode: 'B1-03' },
  { name: 'Lumen Stereo Depth Camera', brand: 'VELOCE', categoryId: 'cat-2', supplierId: 'sup-3', purchasePrice: 460, sellingPrice: 720, stockQuantity: 0, reservedQuantity: 0, minimumStock: 12, maximumStock: 70, warehouse: 'ZONE-B', rackCode: 'B2-01' },
  { name: 'Aegis Laser Calibration Unit', brand: 'AURELIA', categoryId: 'cat-2', supplierId: 'sup-1', purchasePrice: 920, sellingPrice: 1390, stockQuantity: 24, reservedQuantity: 3, minimumStock: 8, maximumStock: 45, warehouse: 'ZONE-B', rackCode: 'B2-02' },
  { name: 'Zenith UWB Mesh Transceiver', brand: 'ZENITH RF', categoryId: 'cat-8', supplierId: 'sup-8', purchasePrice: 290, sellingPrice: 465, stockQuantity: 112, reservedQuantity: 15, minimumStock: 25, maximumStock: 140, warehouse: 'ZONE-B', rackCode: 'B2-03' },
  { name: 'Phantom Encrypted Telemetry Link', brand: 'ZENITH RF', categoryId: 'cat-8', supplierId: 'sup-8', purchasePrice: 610, sellingPrice: 950, stockQuantity: 9, reservedQuantity: 2, minimumStock: 12, maximumStock: 60, warehouse: 'ZONE-B', rackCode: 'B3-01' },
  { name: 'Halo Titanium Acoustic Driver', brand: 'ZENITH RF', categoryId: 'cat-8', supplierId: 'sup-8', purchasePrice: 380, sellingPrice: 590, stockQuantity: 162, reservedQuantity: 10, minimumStock: 20, maximumStock: 130, warehouse: 'ZONE-B', rackCode: 'B3-02' },
  { name: 'Pulse Sub-GHz Antenna Array', brand: 'ZENITH RF', categoryId: 'cat-8', supplierId: 'sup-8', purchasePrice: 210, sellingPrice: 345, stockQuantity: 54, reservedQuantity: 6, minimumStock: 15, maximumStock: 90, warehouse: 'ZONE-B', rackCode: 'B3-03' },
  { name: 'Echo Spatial Beamformer', brand: 'ZENITH RF', categoryId: 'cat-8', supplierId: 'sup-8', purchasePrice: 495, sellingPrice: 780, stockQuantity: 43, reservedQuantity: 5, minimumStock: 12, maximumStock: 80, warehouse: 'ZONE-B', rackCode: 'B3-04' },

  // Zone C - Carbon & Mobility (10 items)
  { name: 'Kurogane Monocoque Frame X1', brand: 'KUROGANE', categoryId: 'cat-3', supplierId: 'sup-2', purchasePrice: 1150, sellingPrice: 1790, stockQuantity: 28, reservedQuantity: 4, minimumStock: 10, maximumStock: 55, warehouse: 'ZONE-C', rackCode: 'C1-01' },
  { name: 'Forged Carbon Chassis Shell', brand: 'KUROGANE', categoryId: 'cat-3', supplierId: 'sup-2', purchasePrice: 820, sellingPrice: 1290, stockQuantity: 5, reservedQuantity: 1, minimumStock: 10, maximumStock: 50, warehouse: 'ZONE-C', rackCode: 'C1-02' },
  { name: 'Titanium Aero Gimbal Mount', brand: 'VANGUARD', categoryId: 'cat-3', supplierId: 'sup-10', purchasePrice: 340, sellingPrice: 530, stockQuantity: 66, reservedQuantity: 7, minimumStock: 15, maximumStock: 90, warehouse: 'ZONE-C', rackCode: 'C1-03' },
  { name: 'Stealth Carbon Server Spine', brand: 'KUROGANE', categoryId: 'cat-3', supplierId: 'sup-2', purchasePrice: 690, sellingPrice: 1050, stockQuantity: 0, reservedQuantity: 0, minimumStock: 10, maximumStock: 50, warehouse: 'ZONE-C', rackCode: 'C2-01' },
  { name: 'Vanguard CNC Alloy Manifold', brand: 'VANGUARD', categoryId: 'cat-3', supplierId: 'sup-10', purchasePrice: 440, sellingPrice: 685, stockQuantity: 49, reservedQuantity: 5, minimumStock: 12, maximumStock: 80, warehouse: 'ZONE-C', rackCode: 'C2-02' },
  { name: 'Silverline Brushless Torque Hub', brand: 'SILVERLINE', categoryId: 'cat-6', supplierId: 'sup-7', purchasePrice: 780, sellingPrice: 1190, stockQuantity: 36, reservedQuantity: 6, minimumStock: 12, maximumStock: 70, warehouse: 'ZONE-C', rackCode: 'C2-03' },
  { name: 'Apex AMR Drivetrain Pod', brand: 'SILVERLINE', categoryId: 'cat-6', supplierId: 'sup-7', purchasePrice: 1540, sellingPrice: 2320, stockQuantity: 8, reservedQuantity: 3, minimumStock: 10, maximumStock: 45, warehouse: 'ZONE-C', rackCode: 'C3-01' },
  { name: 'Harmonic Zero-Backlash Servo', brand: 'SILVERLINE', categoryId: 'cat-6', supplierId: 'sup-7', purchasePrice: 520, sellingPrice: 810, stockQuantity: 124, reservedQuantity: 11, minimumStock: 20, maximumStock: 100, warehouse: 'ZONE-C', rackCode: 'C3-02' },
  { name: 'MagLev Linear Rail Carriage', brand: 'SILVERLINE', categoryId: 'cat-6', supplierId: 'sup-7', purchasePrice: 630, sellingPrice: 970, stockQuantity: 41, reservedQuantity: 4, minimumStock: 10, maximumStock: 75, warehouse: 'ZONE-C', rackCode: 'C3-03' },
  { name: 'Gyro-Stabilized Wheel Core', brand: 'SILVERLINE', categoryId: 'cat-6', supplierId: 'sup-7', purchasePrice: 450, sellingPrice: 695, stockQuantity: 58, reservedQuantity: 6, minimumStock: 15, maximumStock: 85, warehouse: 'ZONE-C', rackCode: 'C3-04' },

  // Zone D - Power & Cryo Thermal (10 items)
  { name: 'Helios Solid-State Cell 48V', brand: 'HELIOS', categoryId: 'cat-5', supplierId: 'sup-4', purchasePrice: 940, sellingPrice: 1380, stockQuantity: 52, reservedQuantity: 8, minimumStock: 15, maximumStock: 90, warehouse: 'ZONE-D', rackCode: 'D1-01' },
  { name: 'Ceramic High-Discharge Pack 96V', brand: 'HELIOS', categoryId: 'cat-5', supplierId: 'sup-4', purchasePrice: 1680, sellingPrice: 2450, stockQuantity: 7, reservedQuantity: 2, minimumStock: 12, maximumStock: 55, warehouse: 'ZONE-D', rackCode: 'D1-02' },
  { name: 'Smart BMS Telemetry Controller', brand: 'HELIOS', categoryId: 'cat-5', supplierId: 'sup-4', purchasePrice: 280, sellingPrice: 440, stockQuantity: 155, reservedQuantity: 16, minimumStock: 25, maximumStock: 130, warehouse: 'ZONE-D', rackCode: 'D1-03' },
  { name: 'Volt-Rail Redundant PDU 12kW', brand: 'HELIOS', categoryId: 'cat-5', supplierId: 'sup-4', purchasePrice: 790, sellingPrice: 1180, stockQuantity: 0, reservedQuantity: 0, minimumStock: 8, maximumStock: 45, warehouse: 'ZONE-D', rackCode: 'D2-01' },
  { name: 'SuperCap Pulse Buffer Module', brand: 'HELIOS', categoryId: 'cat-5', supplierId: 'sup-4', purchasePrice: 410, sellingPrice: 625, stockQuantity: 63, reservedQuantity: 5, minimumStock: 15, maximumStock: 95, warehouse: 'ZONE-D', rackCode: 'D2-02' },
  { name: 'Nordic Vapor-Chamber Block', brand: 'NORDIC CRYO', categoryId: 'cat-7', supplierId: 'sup-5', purchasePrice: 360, sellingPrice: 560, stockQuantity: 79, reservedQuantity: 9, minimumStock: 18, maximumStock: 110, warehouse: 'ZONE-D', rackCode: 'D2-03' },
  { name: 'CryoFlow Liquid-Metal Plate', brand: 'NORDIC CRYO', categoryId: 'cat-7', supplierId: 'sup-5', purchasePrice: 520, sellingPrice: 795, stockQuantity: 9, reservedQuantity: 2, minimumStock: 12, maximumStock: 60, warehouse: 'ZONE-D', rackCode: 'D3-01' },
  { name: 'Micro-Turbine Blower 24V', brand: 'NORDIC CRYO', categoryId: 'cat-7', supplierId: 'sup-5', purchasePrice: 245, sellingPrice: 390, stockQuantity: 88, reservedQuantity: 10, minimumStock: 20, maximumStock: 120, warehouse: 'ZONE-D', rackCode: 'D3-02' },
  { name: 'Phase-Change Heat Matrix', brand: 'NORDIC CRYO', categoryId: 'cat-7', supplierId: 'sup-5', purchasePrice: 615, sellingPrice: 940, stockQuantity: 34, reservedQuantity: 4, minimumStock: 10, maximumStock: 70, warehouse: 'ZONE-D', rackCode: 'D3-03' },
  { name: 'Sub-Zero Coolant Manifold', brand: 'NORDIC CRYO', categoryId: 'cat-7', supplierId: 'sup-5', purchasePrice: 430, sellingPrice: 670, stockQuantity: 46, reservedQuantity: 4, minimumStock: 12, maximumStock: 75, warehouse: 'ZONE-D', rackCode: 'D3-04' },
];

export const DEMO_PRODUCTS: Product[] = PRODUCT_SEEDS.map((seed, index) => {
  const category = DEMO_CATEGORIES.find((c) => c.id === seed.categoryId)!;
  const supplier = DEMO_SUPPLIERS.find((s) => s.id === seed.supplierId)!;
  const num = String(index + 1).padStart(3, '0');
  const sku = `NX-${seed.warehouse.slice(-1)}${num}`;
  return {
    id: `prod-${num}`,
    sku,
    name: seed.name,
    image: createProductArtwork(seed.categoryId, sku, category.accentColor),
    categoryId: seed.categoryId,
    categoryName: category.name,
    brand: seed.brand,
    barcode: `89045210${String(1000 + index * 17)}`,
    purchasePrice: seed.purchasePrice,
    sellingPrice: seed.sellingPrice,
    stockQuantity: seed.stockQuantity,
    reservedQuantity: seed.reservedQuantity,
    minimumStock: seed.minimumStock,
    maximumStock: seed.maximumStock,
    supplierId: seed.supplierId,
    supplierName: supplier.name,
    warehouse: seed.warehouse,
    rackCode: seed.rackCode,
    status: 'ACTIVE',
    description: `${seed.brand} aerospace-grade ${seed.name} engineered for high-throughput industrial deployments in ${seed.warehouse}.`,
    updatedAt: new Date(Date.UTC(2026, 11, 6 - (index % 12), 14, 20)).toISOString(),
  };
});

const CUSTOMER_NAMES = [
  ['Liam Mercer', 'Mercer Robotics Lab', 'APEX'],
  ['Sophia Chen', 'Hyperion Autonomous', 'APEX'],
  ['Julian Vance', 'Vance Motorsport Tech', 'APEX'],
  ['Aria Lindholm', 'Nordic Aeroworks', 'PRIME'],
  ['Dante Moretti', 'Scuderia Toro Systems', 'APEX'],
  ['Maya Patel', 'Quantum Grid Solutions', 'PRIME'],
  ['Ethan Brooks', 'Brooks Automation', 'STANDARD'],
  ['Chloe Moreau', 'Atelier Lumiere Tech', 'PRIME'],
  ['Noah Sato', 'Kyoto Precision Co.', 'APEX'],
  ['Elena Rostova', 'Vortex Telemetry', 'PRIME'],
  ['Lucas Bennett', 'Bennett Industrial', 'STANDARD'],
  ['Zara Al-Fayed', 'Mirage Drone Labs', 'PRIME'],
  ['Henrik Solberg', 'Fjord Energy Systems', 'STANDARD'],
  ['Camila Reyes', 'Sierra Optics Corp', 'PRIME'],
  ['Owen Gallagher', 'Celtic Driveworks', 'STANDARD'],
  ['Nora Kim', 'Seoul Dynamics', 'APEX'],
  ['Victor Novak', 'Prague Cybernetics', 'STANDARD'],
  ['Isabella Rossi', 'Modena Composite Lab', 'PRIME'],
  ['Sebastian Hale', 'Hale Aerospace', 'APEX'],
  ['Ava Sterling', 'Sterling Defense Tech', 'PRIME'],
] as const;

export const DEMO_CUSTOMERS: Customer[] = CUSTOMER_NAMES.map(([name, company, tier], idx) => {
  const num = String(idx + 1).padStart(2, '0');
  const spent = tier === 'APEX' ? 42000 + idx * 3150 : tier === 'PRIME' ? 18500 + idx * 1450 : 5400 + idx * 620;
  return {
    id: `cust-${num}`,
    name,
    company,
    email: `${name.toLowerCase().replace(' ', '.')}@${company.toLowerCase().replace(/[^a-z]/g, '')}.com`,
    phone: `+1 415 80${idx % 9}-${String(2100 + idx * 111).slice(0, 4)}`,
    address: `${110 + idx * 14} Innovation Parkway, Suite ${200 + idx}, Tech District`,
    tier,
    totalSpent: spent,
    ordersCount: 4 + (idx % 14),
    lastOrderDate: new Date(Date.UTC(2026, 11, 5 - (idx % 20), 11, 0)).toISOString(),
    joinedAt: new Date(Date.UTC(2025, idx % 11, 10, 9, 0)).toISOString(),
  };
});

export const DEMO_PURCHASE_ORDERS: PurchaseOrder[] = Array.from({ length: 15 }, (_, idx) => {
  const supplier = DEMO_SUPPLIERS[idx % DEMO_SUPPLIERS.length];
  const p1 = DEMO_PRODUCTS[(idx * 2) % DEMO_PRODUCTS.length];
  const p2 = DEMO_PRODUCTS[(idx * 2 + 7) % DEMO_PRODUCTS.length];
  const qty1 = 10 + (idx % 5) * 6;
  const qty2 = 6 + (idx % 4) * 4;
  const items = [
    {
      productId: p1.id,
      productName: p1.name,
      sku: p1.sku,
      quantity: qty1,
      unitPrice: p1.purchasePrice,
      subtotal: qty1 * p1.purchasePrice,
    },
    {
      productId: p2.id,
      productName: p2.name,
      sku: p2.sku,
      quantity: qty2,
      unitPrice: p2.purchasePrice,
      subtotal: qty2 * p2.purchasePrice,
    },
  ];
  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
  const taxRate = 8;
  const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
  const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;
  const deliveryStatuses: PurchaseOrder['deliveryStatus'][] = ['DELIVERED', 'IN_TRANSIT', 'PROCESSING', 'DELIVERED', 'DELAYED'];
  const paymentStatuses: PurchaseOrder['paymentStatus'][] = ['PAID', 'PENDING', 'PARTIAL', 'PAID', 'PENDING'];

  return {
    id: `po-${String(idx + 1).padStart(3, '0')}`,
    orderNumber: `PO-2026-${String(4100 + idx)}`,
    supplierId: supplier.id,
    supplierName: supplier.name,
    items,
    subtotal,
    taxRate,
    taxAmount,
    grandTotal,
    orderDate: new Date(Date.UTC(2026, 10, 12 + idx, 9, 30)).toISOString(),
    expectedDelivery: new Date(Date.UTC(2026, 11, 2 + idx, 17, 0)).toISOString(),
    paymentStatus: paymentStatuses[idx % paymentStatuses.length],
    deliveryStatus: deliveryStatuses[idx % deliveryStatuses.length],
    notes: idx % 3 === 0 ? 'Priority air-freight climate controlled pallet' : 'Standard automated dock intake',
  };
});

const PAYMENT_METHODS: SaleTransaction['paymentMethod'][] = ['CARD', 'BANK_TRANSFER', 'UPI', 'CASH'];

export const DEMO_SALES: SaleTransaction[] = Array.from({ length: 25 }, (_, idx) => {
  const customer = DEMO_CUSTOMERS[idx % DEMO_CUSTOMERS.length];
  const p1 = DEMO_PRODUCTS[(idx * 3) % DEMO_PRODUCTS.length];
  const p2 = DEMO_PRODUCTS[(idx * 3 + 5) % DEMO_PRODUCTS.length];
  const q1 = 1 + (idx % 4);
  const q2 = 1 + ((idx + 1) % 3);
  const items = [
    {
      productId: p1.id,
      productName: p1.name,
      sku: p1.sku,
      quantity: q1,
      unitPrice: p1.sellingPrice,
      lineTotal: q1 * p1.sellingPrice,
    },
    ...(idx % 2 === 0
      ? [
          {
            productId: p2.id,
            productName: p2.name,
            sku: p2.sku,
            quantity: q2,
            unitPrice: p2.sellingPrice,
            lineTotal: q2 * p2.sellingPrice,
          },
        ]
      : []),
  ];
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const discountPercent = customer.tier === 'APEX' ? 8 : customer.tier === 'PRIME' ? 4 : 0;
  const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
  const taxable = subtotal - discountAmount;
  const taxRate = 8.5;
  const taxAmount = Math.round(taxable * (taxRate / 100) * 100) / 100;
  const grandTotal = Math.round((taxable + taxAmount) * 100) / 100;

  // Spread across months of 2026 so charts are rich and dynamic
  const monthOffset = idx < 12 ? idx : 11;
  const day = 1 + ((idx * 3) % 27);

  return {
    id: `sale-${String(idx + 1).padStart(3, '0')}`,
    invoiceNumber: `NX-INV-${String(9001 + idx)}`,
    customerId: customer.id,
    customerName: customer.name,
    items,
    subtotal,
    discountPercent,
    discountAmount,
    taxRate,
    taxAmount,
    grandTotal,
    paymentMethod: PAYMENT_METHODS[idx % PAYMENT_METHODS.length],
    status: 'COMPLETED',
    createdAt: new Date(Date.UTC(2026, monthOffset, day, 10 + (idx % 8), 15)).toISOString(),
    cashier: 'Elena Vance (Ops Lead)',
  };
});

export const DEMO_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-001',
    productId: 'prod-001',
    productName: DEMO_PRODUCTS[0].name,
    sku: DEMO_PRODUCTS[0].sku,
    type: 'PURCHASE_IN',
    quantityDelta: 18,
    previousStock: 24,
    newStock: 42,
    toWarehouse: 'ZONE-A',
    reference: 'PO-2026-4100',
    reason: 'Scheduled restock from Apex Silicon Foundry',
    performedBy: 'Automated Dock Intake',
    timestamp: '2026-12-06T14:20:00Z',
  },
  {
    id: 'mov-002',
    productId: 'prod-002',
    productName: DEMO_PRODUCTS[1].name,
    sku: DEMO_PRODUCTS[1].sku,
    type: 'SALE_OUT',
    quantityDelta: -4,
    previousStock: 12,
    newStock: 8,
    fromWarehouse: 'ZONE-A',
    reference: 'NX-INV-9024',
    reason: 'Enterprise fulfillment for Hyperion Autonomous',
    performedBy: 'Elena Vance',
    timestamp: '2026-12-06T11:45:00Z',
  },
  {
    id: 'mov-003',
    productId: 'prod-012',
    productName: DEMO_PRODUCTS[11].name,
    sku: DEMO_PRODUCTS[11].sku,
    type: 'DAMAGED',
    quantityDelta: -2,
    previousStock: 8,
    newStock: 6,
    fromWarehouse: 'ZONE-B',
    reference: 'QC-INSPECT-88',
    reason: 'Optic coating micro-fracture detected during laser QA',
    performedBy: 'Marcus K.',
    timestamp: '2026-12-05T17:10:00Z',
  },
  {
    id: 'mov-004',
    productId: 'prod-021',
    productName: DEMO_PRODUCTS[20].name,
    sku: DEMO_PRODUCTS[20].sku,
    type: 'TRANSFER',
    quantityDelta: 6,
    previousStock: 22,
    newStock: 28,
    fromWarehouse: 'ZONE-D',
    toWarehouse: 'ZONE-C',
    reference: 'TR-409',
    reason: 'Rebalanced composite bays for robotics assembly line',
    performedBy: 'Elena Vance',
    timestamp: '2026-12-05T09:30:00Z',
  },
  {
    id: 'mov-005',
    productId: 'prod-005',
    productName: DEMO_PRODUCTS[4].name,
    sku: DEMO_PRODUCTS[4].sku,
    type: 'ADJUSTMENT_ADD',
    quantityDelta: 25,
    previousStock: 110,
    newStock: 135,
    toWarehouse: 'ZONE-A',
    reference: 'AUDIT-Q4-01',
    reason: 'Cycle count reconciliation surplus verified',
    performedBy: 'Sora Takahashi',
    timestamp: '2026-12-04T16:05:00Z',
  },
  {
    id: 'mov-006',
    productId: 'prod-004',
    productName: DEMO_PRODUCTS[3].name,
    sku: DEMO_PRODUCTS[3].sku,
    type: 'SALE_OUT',
    quantityDelta: -5,
    previousStock: 5,
    newStock: 0,
    fromWarehouse: 'ZONE-A',
    reference: 'NX-INV-9021',
    reason: 'Final stock allocated to Vance Motorsport Tech',
    performedBy: 'Elena Vance',
    timestamp: '2026-12-04T12:15:00Z',
  },
  {
    id: 'mov-007',
    productId: 'prod-032',
    productName: DEMO_PRODUCTS[31].name,
    sku: DEMO_PRODUCTS[31].sku,
    type: 'ADJUSTMENT_REDUCE',
    quantityDelta: -3,
    previousStock: 10,
    newStock: 7,
    fromWarehouse: 'ZONE-D',
    reference: 'CELL-TEST-14',
    reason: 'Allocated to R&D thermal stress bench',
    performedBy: 'Marcus K.',
    timestamp: '2026-12-03T15:40:00Z',
  },
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: '4 Critical Stockouts Detected',
    message: 'Helix Dual-SoC, Lumen Depth Camera, Stealth Carbon Spine, and Volt-Rail PDU are at 0 units.',
    severity: 'critical',
    timestamp: '2026-12-06T16:10:00Z',
    read: false,
    link: '/inventory',
  },
  {
    id: 'notif-2',
    title: 'Low Stock Threshold Breached',
    message: '8 SKUs across Zones A–D have dropped below minimum safety reserve.',
    severity: 'warning',
    timestamp: '2026-12-06T14:40:00Z',
    read: false,
    link: '/warehouse',
  },
  {
    id: 'notif-3',
    title: 'PO-2026-4101 In Transit',
    message: 'Kurogane Composites shipment cleared customs — ETA 48h to Zone C.',
    severity: 'info',
    timestamp: '2026-12-06T10:25:00Z',
    read: false,
    link: '/purchase-orders',
  },
  {
    id: 'notif-4',
    title: 'Monthly Revenue Target Exceeded',
    message: 'Q4 direct enterprise sales surpassed benchmark by +18.4%.',
    severity: 'success',
    timestamp: '2026-12-05T19:00:00Z',
    read: true,
    link: '/analytics',
  },
];
