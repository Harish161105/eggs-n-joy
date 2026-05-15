// src/services/hooks.ts
// React Query hooks — all connected to real backend API
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import {
  shedsApi, flocksApi, dailyOpsApi, salesApi,
  vendorsApi, expensesApi, feedApi, dashboardApi,
} from './api';

// ── Helper to show errors ─────────────────────────────────────────────────────
function useErrorToast() {
  return (err: unknown) => {
    const message = err instanceof Error ? err.message : 'Something went wrong';
    toast({ title: 'Error', description: message, variant: 'destructive' });
  };
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const useDashboardStats = () =>
  useQuery({ queryKey: ['dashboard', 'stats'], queryFn: dashboardApi.getStats });

export const useEggTrend = (days = 7) =>
  useQuery({ queryKey: ['dashboard', 'egg-trend', days], queryFn: () => dashboardApi.getEggTrend(days) });

export const useFeedByFlock = () =>
  useQuery({ queryKey: ['dashboard', 'feed-by-flock'], queryFn: dashboardApi.getFeedByFlock });

export const useRecentActivity = () =>
  useQuery({ queryKey: ['dashboard', 'recent-activity'], queryFn: dashboardApi.getRecentActivity });

export const useInventorySummary = () =>
  useQuery({ queryKey: ['dashboard', 'inventory'], queryFn: dashboardApi.getInventory });

export const useReports = (start: string, end: string) =>
  useQuery({
    queryKey: ['reports', start, end],
    queryFn: () => dashboardApi.getReports(start, end),
    enabled: !!start && !!end,
  });

// ── Sheds ─────────────────────────────────────────────────────────────────────
export const useSheds = () =>
  useQuery({ queryKey: ['sheds'], queryFn: shedsApi.getAll });

export const useAddShed = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: shedsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sheds'] });
      toast({ title: 'Shed added', description: 'Shed created successfully.' });
    },
    onError,
  });
};

export const useUpdateShed = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => shedsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sheds'] });
      toast({ title: 'Shed updated' });
    },
    onError,
  });
};

export const useDeleteShed = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: shedsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sheds'] });
      toast({ title: 'Shed deleted' });
    },
    onError,
  });
};

// ── Flocks ────────────────────────────────────────────────────────────────────
export const useFlocks = () =>
  useQuery({ queryKey: ['flocks'], queryFn: flocksApi.getAll });

export const useActiveFlocks = () =>
  useQuery({ queryKey: ['flocks', 'active'], queryFn: flocksApi.getActive });

export const useAddFlock = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: flocksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flocks'] });
      toast({ title: 'Flock added', description: 'Flock created successfully.' });
    },
    onError,
  });
};

export const useUpdateFlock = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => flocksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flocks'] });
      toast({ title: 'Flock updated' });
    },
    onError,
  });
};

// ── Daily Operations ──────────────────────────────────────────────────────────
export const useDailyProduction = (date: string) =>
  useQuery({
    queryKey: ['daily-ops', date],
    queryFn: () => dailyOpsApi.get(date),
    enabled: !!date,
  });

export const useSaveDailyProduction = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ date, entries }: { date: string; entries: any[] }) =>
      dailyOpsApi.saveBulk(date, entries),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-ops'] });
      queryClient.invalidateQueries({ queryKey: ['flocks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast({ title: 'Saved', description: 'Daily production saved successfully.' });
    },
    onError,
  });
};

// ── Sales ─────────────────────────────────────────────────────────────────────
export const useSales = (start?: string, end?: string) =>
  useQuery({ queryKey: ['sales', start, end], queryFn: () => salesApi.getAll(start, end) });

export const useAddSale = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: salesApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast({ title: 'Sale recorded', description: `Invoice: ${data.invoice_number}` });
    },
    onError,
  });
};

export const useUpdatePaymentStatus = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'paid' | 'pending' }) =>
      salesApi.updatePayment(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast({ title: 'Payment status updated' });
    },
    onError,
  });
};

export const useBuyers = () =>
  useQuery({ queryKey: ['buyers'], queryFn: salesApi.getBuyers });

export const useAddBuyer = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: salesApi.createBuyer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyers'] });
      toast({ title: 'Buyer added' });
    },
    onError,
  });
};

export const useUpdateBuyer = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => salesApi.updateBuyer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyers'] });
      toast({ title: 'Buyer updated' });
    },
    onError,
  });
};

export const useDeleteBuyer = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: salesApi.deleteBuyer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyers'] });
      toast({ title: 'Buyer deleted' });
    },
    onError,
  });
};

// ── Vendors ───────────────────────────────────────────────────────────────────
export const useVendors = () =>
  useQuery({ queryKey: ['vendors'], queryFn: vendorsApi.getAll });

export const useAddVendor = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: vendorsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      toast({ title: 'Vendor added' });
    },
    onError,
  });
};

export const useUpdateVendor = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => vendorsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      toast({ title: 'Vendor updated' });
    },
    onError,
  });
};

export const useDeleteVendor = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: vendorsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      toast({ title: 'Vendor deleted' });
    },
    onError,
  });
};

// ── Expenses ──────────────────────────────────────────────────────────────────
export const useExpenses = (params?: { category?: string; start?: string; end?: string }) =>
  useQuery({ queryKey: ['expenses', params], queryFn: () => expensesApi.getAll(params) });

export const useAddExpense = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: expensesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast({ title: 'Expense added' });
    },
    onError,
  });
};

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => expensesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast({ title: 'Expense updated' });
    },
    onError,
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: expensesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast({ title: 'Expense deleted' });
    },
    onError,
  });
};

// ── Feed ──────────────────────────────────────────────────────────────────────
export const useRawMaterials = () =>
  useQuery({ queryKey: ['feed', 'materials'], queryFn: feedApi.getMaterials });

export const useAddRawMaterial = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: feedApi.createMaterial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed', 'materials'] });
      toast({ title: 'Material added' });
    },
    onError,
  });
};

export const useUpdateRawMaterial = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => feedApi.updateMaterial(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed', 'materials'] });
      toast({ title: 'Material updated' });
    },
    onError,
  });
};

export const useDeleteRawMaterial = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: feedApi.deleteMaterial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed', 'materials'] });
      toast({ title: 'Material deleted' });
    },
    onError,
  });
};

export const useFeedFormulas = () =>
  useQuery({ queryKey: ['feed', 'formulas'], queryFn: feedApi.getFormulas });

export const useAddFeedFormula = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: feedApi.createFormula,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed', 'formulas'] });
      toast({ title: 'Formula added' });
    },
    onError,
  });
};

export const useFeedProduction = () =>
  useQuery({ queryKey: ['feed', 'production'], queryFn: feedApi.getProduction });

export const useAddFeedProduction = () => {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: feedApi.createProduction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed', 'production'] });
      toast({ title: 'Production run logged' });
    },
    onError,
  });
};
