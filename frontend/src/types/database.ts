// Database types matching schema.sql

export interface Shed {
  id: number;
  name: string;
  capacity: number | null;
  location: string | null;
  created_date: string;
}

export interface Flock {
  id: number;
  shed_id: number | null;
  batch_number: string;
  bird_type: string;
  breed: string | null;
  initial_count: number;
  arrival_date: string | null;
  expected_lay_start: string | null;
  status: 'active' | 'sold' | 'depleted';
  notes: string | null;
  total_eggs: number;
  total_mortality: number;
  total_feed_consumed: number;
  // Joined fields
  shed_name?: string;
}

export interface DailyProduction {
  id: number;
  date: string;
  flock_id: number;
  eggs_collected: number;
  cracked_eggs: number;
  mortality: number;
  birds_sold: number;
  feed_consumed: number;
  notes: string | null;
  // Joined fields
  batch_number?: string;
  shed_name?: string;
}

export interface RawMaterial {
  id: number;
  name: string;
  unit: string;
  current_stock: number;
  min_stock_level: number | null;
  vendor_id: number | null;
  // Joined
  vendor_name?: string;
}

export interface FeedFormula {
  id: number;
  name: string;
  protein_percentage: number | null;
  energy_kcal: number | null;
  is_active: boolean;
}

export interface FormulaIngredient {
  id: number;
  formula_id: number;
  material_id: number;
  percentage: number;
  // Joined
  material_name?: string;
}

export interface EggBuyer {
  id: number;
  name: string;
  contact: string | null;
  address: string | null;
  rate_per_egg: number | null;
  payment_terms: string | null;
}

export interface EggSale {
  id: number;
  invoice_number: string;
  sale_date: string;
  buyer_id: number | null;
  total_eggs: number;
  cracked_eggs: number;
  rate_per_egg: number;
  total_amount: number;
  payment_status: 'paid' | 'pending';
  notes: string | null;
  // Joined
  buyer_name?: string;
}

export interface Vendor {
  id: number;
  name: string;
  contact: string | null;
  address: string | null;
  notes: string | null;
}

export type ExpenseCategory = 'medicine' | 'vaccine' | 'labor' | 'electricity' | 'transport' | 'misc' | 'feed' | 'other';

export interface Expense {
  id: number;
  date: string;
  category: ExpenseCategory;
  amount: number;
  description: string | null;
  receipt_number: string | null;
}

export interface EggInventory {
  shed_id: number;
  shed_name: string;
  good_eggs: number;
  cracked_eggs: number;
  total_eggs: number;
  last_updated: string;
}

// Dashboard summary types
export interface DashboardStats {
  totalEggsToday: number;
  totalEggsWeek: number;
  totalEggsMonth: number;
  mortalityToday: number;
  mortalityWeek: number;
  feedConsumedToday: number;
  activeFlocks: number;
  totalBirds: number;
  pendingPayments: number;
  todaysSales: number;
}

export interface FlockSummary {
  id: number;
  batch_number: string;
  shed_name: string | null;
  initial_count: number;
  total_eggs: number;
  total_mortality: number;
  total_feed_consumed: number;
  feed_efficiency: number;
}
