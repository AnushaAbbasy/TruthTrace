import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_NOTIFICATION_PREFERENCES,
  INITIAL_USER_PROFILE,
} from '../data/mockData';
import {
  AnalysisReport,
  CreateAnalysisPayload,
  NotificationItem,
  NotificationPreferences,
  ProductAnalysis,
  ReviewItem,
  TrendPoint,
  UserProfile,
} from '../data/types';
import { truthTraceApi } from '../services/api';
import { ThemePreference, useTheme } from '../hooks/useTheme';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface AppContextValue {
  loading: boolean;
  error: string | null;
  products: ProductAnalysis[];
  reviews: ReviewItem[];
  reports: AnalysisReport[];
  trends: TrendPoint[];
  notifications: NotificationItem[];
  userProfile: UserProfile;
  notificationPrefs: NotificationPreferences;
  globalSearch: string;
  theme: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  toasts: ToastMessage[];
  setGlobalSearch: (value: string) => void;
  setTheme: (value: ThemePreference) => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  updateNotificationPrefs: (updates: Partial<NotificationPreferences>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  submitAnalysis: (payload: CreateAnalysisPayload) => Promise<ProductAnalysis>;
  reloadData: () => Promise<void>;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductAnalysis[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reports, setReports] = useState<AnalysisReport[]>([]);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(
    INITIAL_NOTIFICATION_PREFERENCES
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodData, revData, repData, trendData, notifData] = await Promise.all([
        truthTraceApi.fetchProducts(),
        truthTraceApi.fetchReviews(),
        truthTraceApi.fetchReports(),
        truthTraceApi.fetchTrends(),
        truthTraceApi.fetchNotifications(),
      ]);
      setProducts(prodData);
      setReviews(revData);
      setReports(repData);
      setTrends(trendData);
      setNotifications(notifData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load TruthTrace data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  const updateUserProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setUserProfile((prev) => ({ ...prev, ...updates }));
      pushToast({
        type: 'success',
        title: 'Profile updated',
        description: 'Your changes have been saved locally for this session.',
      });
    },
    [pushToast]
  );

  const updateNotificationPrefs = useCallback((updates: Partial<NotificationPreferences>) => {
    setNotificationPrefs((prev) => ({ ...prev, ...updates }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const submitAnalysis = useCallback(
    async (payload: CreateAnalysisPayload): Promise<ProductAnalysis> => {
      const result = await truthTraceApi.simulateAnalysis(payload);
      setProducts((prev) => [result.product, ...prev]);
      setReviews((prev) => [...result.reviews, ...prev]);
      setReports((prev) => [result.report, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'Simulated analysis finished',
          description: `${result.product.name} (${result.product.totalReviews} rows) is ready to inspect.`,
          date: result.product.analysisDate,
          read: false,
          linkTo: `/products/${result.product.id}`,
        },
        ...prev,
      ]);
      pushToast({
        type: 'success',
        title: 'Analysis complete',
        description: `${result.product.name} has been added to your dashboard and reports.`,
      });
      return result.product;
    },
    [pushToast]
  );

  return (
    <AppContext.Provider
      value={{
        loading,
        error,
        products,
        reviews,
        reports,
        trends,
        notifications,
        userProfile,
        notificationPrefs,
        globalSearch,
        theme,
        resolvedTheme,
        toasts,
        setGlobalSearch,
        setTheme,
        updateUserProfile,
        updateNotificationPrefs,
        markAllNotificationsRead,
        markNotificationRead,
        submitAnalysis,
        reloadData,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
