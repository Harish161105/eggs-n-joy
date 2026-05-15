// frontend/src/electron/types.d.ts
// Electron API Type Definitions for Eggs n Joy

export interface ElectronAPI {
  // Test connection
  ping: () => Promise<string>;
  
  // Raw database operations
  query: (sql: string, params?: any[]) => Promise<any>;
  exec: (sql: string, params?: any[]) => Promise<any>;
  
  // Sheds management
  getSheds: () => Promise<Shed[]>;
  addShed: (shed: ShedInput) => Promise<{ success: boolean; id: number }>;
  updateShed: (id: number, updates: Partial<Shed>) => Promise<{ success: boolean }>;
  deleteShed: (id: number) => Promise<{ success: boolean }>;
  
  // Flocks management
  getFlocks: () => Promise<Flock[]>;
  getActiveFlocks: () => Promise<Flock[]>;
  addFlock: (flock: FlockInput) => Promise<{ success: boolean; id: number }>;
  updateFlock: (id: number, updates: Partial<Flock>) => Promise<{ success: boolean }>;
  
  // DAILY OPERATIONS (PRIORITY)
  getDailyProduction: (date: string) => Promise<DailyProduction[]>;
  saveDailyProduction: (data: DailyProductionInput) => Promise<{ success: boolean }>;
  getTodayProduction: () => Promise<DailyProduction[]>;
  
  // EGG INVENTORY
  getEggInventory: (date?: string) => Promise<EggInventory[]>;
  getCurrentEggInventory: () => Promise<EggInventory[]>;
  updateEggInventory: (data: EggInventoryInput) => Promise<{ success: boolean }>;
  
  // EGG SALES
  getEggSales: (startDate?: string, endDate?: string) => Promise<EggSale[]>;
  addEggSale: (sale: EggSaleInput) => Promise<{ success: boolean; id: number; invoiceNumber: string }>;
  
  // BUYERS
  getBuyers: () => Promise<Buyer[]>;
  addBuyer: (buyer: BuyerInput) => Promise<{ success: boolean; id: number }>;
  
  // BACKUP & EXPORT
  createBackup: () => Promise<string | null>;
  exportData: (format: 'excel' | 'csv', tables?: string[]) => Promise<string | null>;
  
  // REPORTS
  getProductionReport: (startDate: string, endDate: string) => Promise<ProductionReport[]>;
  
  // UTILITIES
  openDialog: (options: any) => Promise<any>;
  showNotification: (title: string, body: string) => Promise<void>;
}

// ============ DATA INTERFACES ============

export interface Shed {
  id: number;
  name: string;
  capacity: number;
  location: string;
  created_date: string;
}

export interface ShedInput {
  name: string;
  capacity?: number;
  location?: string;
}

export interface Flock {
  id: number;
  shed_id: number;
  shed_name: string;  // Joined from sheds
  batch_number: string;
  bird_type: string;
  breed: string;
  initial_count: number;
  arrival_date: string;
  expected_lay_start: string;
  status: 'active' | 'sold' | 'depleted';
  notes: string;
  total_eggs: number;
  total_mortality: number;
  total_feed_consumed: number;
}

export interface FlockInput {
  shedId: number;
  batchNumber: string;
  birdType?: string;
  breed?: string;
  initialCount: number;
  arrivalDate: string;
  expectedLayStart?: string;
  status?: 'active' | 'sold' | 'depleted';
  notes?: string;
}

export interface DailyProduction {
  id: number;
  date: string;
  flock_id: number;
  flock_name?: string;  // Joined field
  batch_number?: string; // Joined field
  eggs_collected: number;
  cracked_eggs: number;
  mortality: number;
  birds_sold: number;
  feed_consumed: number;
  notes: string;
}

export interface DailyProductionInput {
  date: string;
  flock_id: number;
  eggs_collected?: number;
  cracked_eggs?: number;
  mortality?: number;
  birds_sold?: number;
  feed_consumed?: number;
  notes?: string;
}

export interface EggInventory {
  id: number;
  date: string;
  flock_id: number;
  flock_name?: string;  // Joined field
  batch_number?: string; // Joined field
  eggs_added: number;
  eggs_sold: number;
  eggs_damaged: number;
  eggs_wasted: number;
  current_stock: number;
  notes: string;
}

export interface EggInventoryInput {
  date?: string;
  flock_id: number;
  eggs_added?: number;
  eggs_sold?: number;
  eggs_damaged?: number;
  eggs_wasted?: number;
  current_stock?: number;
  notes?: string;
}

export interface EggSale {
  id: number;
  invoice_number: string;
  sale_date: string;
  buyer_id: number;
  buyer_name?: string;  // Joined field
  inventory_id: number;
  total_eggs: number;
  cracked_eggs: number;
  rate_per_egg: number;
  total_amount: number;
  payment_status: 'paid' | 'pending';
  notes: string;
  batch_number?: string; // Joined field
}

export interface EggSaleInput {
  flock_id: number;
  buyer_id: number;
  total_eggs: number;
  cracked_eggs?: number;
  rate_per_egg: number;
  sale_date?: string;
  payment_status?: 'paid' | 'pending';
  notes?: string;
}

export interface Buyer {
  id: number;
  name: string;
  contact: string;
  address: string;
  rate_per_egg: number;
  payment_terms: string;
}

export interface BuyerInput {
  name: string;
  contact?: string;
  address?: string;
  rate_per_egg?: number;
  payment_terms?: string;
}

export interface ProductionReport {
  date: string;
  batch_number: string;
  shed_name: string;
  total_eggs: number;
  total_cracked: number;
  total_mortality: number;
  total_feed: number;
  feed_efficiency: number;
}

// Window extension for TypeScript
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

// Empty export to make this a module
export {};