'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { User, Product, Enquiry, AppNotification } from '@/types';
import { CURRENT_USER, SAMPLE_USERS } from '@/data/sampleData';

interface MarketplaceContextType {
  currentUser: User;
  allUsers: User[];
  switchActiveUser: (userId: string) => Promise<void>;
  updateCurrentUser: (userData: Partial<User>) => Promise<void>;
  products: Product[];
  addProduct: (
    product: Omit<Product, 'id' | 'createdAt' | 'sellerId' | 'sellerName' | 'imageUrl'> & {
      imageUrl?: string;
    }
  ) => Promise<string>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  favorites: string[];
  toggleFavorite: (productId: string) => Promise<void>;
  removeUnavailableFavorites: () => Promise<void>;
  isFavorite: (productId: string) => boolean;
  enquiries: Enquiry[];
  addEnquiry: (
    productId: string,
    message: string,
    offerPrice?: number
  ) => Promise<{ ok: boolean; error?: string }>;
  updateEnquiryStatus: (
    enquiryId: string,
    status: 'Accepted' | 'Rejected',
    sellerResponse?: string,
    reserveListing?: boolean
  ) => Promise<void>;
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  resetToSampleData: () => Promise<void>;
  refreshData: () => Promise<void>;
  isLoading: boolean;
  apiError: string | null;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(
  undefined
);

const ACTIVE_USER_KEY = 'secondshelf_active_user_id';

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeUserId, setActiveUserId] = useState<string>(CURRENT_USER.id);
  const [allUsers, setAllUsers] = useState<User[]>(SAMPLE_USERS);
  const [currentUser, setCurrentUser] = useState<User>(CURRENT_USER);
  const [products, setProducts] = useState<Product[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const loadUserScopedData = useCallback(async (userId: string) => {
    const [usersRes, listingsRes, enquiriesRes, favoritesRes, notifRes] =
      await Promise.all([
        fetch('/api/users', { cache: 'no-store' }),
        fetch('/api/listings?includeDeactivated=true', { cache: 'no-store' }),
        fetch(`/api/enquiries?userId=${encodeURIComponent(userId)}`, {
          cache: 'no-store',
        }),
        fetch(`/api/favorites?userId=${encodeURIComponent(userId)}`, {
          cache: 'no-store',
        }),
        fetch(`/api/notifications?userId=${encodeURIComponent(userId)}`, {
          cache: 'no-store',
        }),
      ]);

    if (!usersRes.ok || !listingsRes.ok || !enquiriesRes.ok || !favoritesRes.ok || !notifRes.ok) {
      throw new Error('Failed to load marketplace data from server.');
    }

    const [usersJson, listingsJson, enquiriesJson, favoritesJson, notifJson] =
      await Promise.all([
        usersRes.json(),
        listingsRes.json(),
        enquiriesRes.json(),
        favoritesRes.json(),
        notifRes.json(),
      ]);

    const fetchedUsers: User[] = usersJson.users ?? SAMPLE_USERS;
    const matchedUser =
      fetchedUsers.find((u) => u.id === userId) ?? fetchedUsers[0] ?? CURRENT_USER;

    setAllUsers(fetchedUsers);
    setCurrentUser(matchedUser);
    setProducts(listingsJson.products ?? []);
    setEnquiries(enquiriesJson.enquiries ?? []);
    setFavorites(favoritesJson.favorites ?? matchedUser.favorites ?? []);
    setNotifications(notifJson.notifications ?? []);
  }, []);

  const refreshData = useCallback(async () => {
    try {
      setApiError(null);
      await loadUserScopedData(activeUserId);
    } catch (err) {
      console.error('Error refreshing marketplace data:', err);
      setApiError(
        err instanceof Error ? err.message : 'Unable to connect to database.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, loadUserScopedData]);

  useEffect(() => {
    (async () => {
      let initialId = CURRENT_USER.id;
      try {
        const saved = localStorage.getItem(ACTIVE_USER_KEY);
        if (saved) initialId = saved;
      } catch {
        // Ignore storage access failures
      }

      try {
        setApiError(null);
        await loadUserScopedData(initialId);
        setActiveUserId(initialId);
      } catch (err) {
        console.error('Initial marketplace load failed:', err);
        setApiError(
          err instanceof Error
            ? err.message
            : 'Unable to load marketplace data from MongoDB.'
        );
      } finally {
        setIsLoading(false);
      }
    })();
  }, [loadUserScopedData]);

  const switchActiveUser = async (userId: string) => {
    setActiveUserId(userId);
    try {
      localStorage.setItem(ACTIVE_USER_KEY, userId);
    } catch {
      // Ignore
    }
    setIsLoading(true);
    try {
      await loadUserScopedData(userId);
    } catch (err) {
      console.error('Failed to switch user:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const updateCurrentUser = async (userData: Partial<User>) => {
    const res = await fetch('/api/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, ...userData }),
    });
    if (!res.ok) {
      throw new Error('Failed to update profile');
    }
    const data = await res.json();
    if (data.user) {
      setCurrentUser(data.user);
      setAllUsers((prev) =>
        prev.map((u) => (u.id === data.user.id ? data.user : u))
      );
      // Refresh products in case sellerName changed
      await loadUserScopedData(currentUser.id);
    }
  };

  const addProduct = async (
    newProdData: Omit<
      Product,
      'id' | 'createdAt' | 'sellerId' | 'sellerName' | 'imageUrl'
    > & { imageUrl?: string }
  ): Promise<string> => {
    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newProdData,
        sellerId: currentUser.id,
        sellerName: currentUser.name,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create listing');
    }
    const created: Product = data.product;
    setProducts((prev) => [created, ...prev]);
    return created.id;
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const res = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update listing');
    }
    const updated: Product = data.product;
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  const deleteProduct = async (id: string) => {
    const res = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      throw new Error('Failed to delete listing');
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setFavorites((prev) => prev.filter((favId) => favId !== id));
  };

  const toggleFavorite = async (productId: string) => {
    // Optimistic update
    const wasFav = favorites.includes(productId);
    setFavorites((prev) =>
      wasFav ? prev.filter((id) => id !== productId) : [...prev, productId]
    );

    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, productId }),
      });
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.favorites ?? []);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
      // Revert on failure
      setFavorites((prev) =>
        wasFav ? [...prev, productId] : prev.filter((id) => id !== productId)
      );
    }
  };

  const removeUnavailableFavorites = async () => {
    const res = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        action: 'removeUnavailable',
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setFavorites(data.favorites ?? []);
    }
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  const addEnquiry = async (
    productId: string,
    message: string,
    offerPrice?: number
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          buyerId: currentUser.id,
          buyerName: currentUser.name,
          buyerEmail: currentUser.email,
          message,
          offerPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Failed to submit enquiry.' };
      }
      setEnquiries((prev) => [data.enquiry, ...prev]);
      return { ok: true };
    } catch (err) {
      console.error('addEnquiry failed:', err);
      return { ok: false, error: 'Network error while submitting enquiry.' };
    }
  };

  const updateEnquiryStatus = async (
    enquiryId: string,
    status: 'Accepted' | 'Rejected',
    sellerResponse?: string,
    reserveListing?: boolean
  ) => {
    const res = await fetch(`/api/enquiries/${encodeURIComponent(enquiryId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, sellerResponse, reserveListing }),
    });
    if (!res.ok) {
      throw new Error('Failed to update enquiry status');
    }
    await loadUserScopedData(currentUser.id);
  };

  const markNotificationRead = async (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, notificationId }),
    });
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, markAll: true }),
    });
  };

  const resetToSampleData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/seed?reset=true', { method: 'POST' });
      if (!res.ok) throw new Error('Reset failed');
      setActiveUserId(CURRENT_USER.id);
      try {
        localStorage.setItem(ACTIVE_USER_KEY, CURRENT_USER.id);
      } catch {
        // Ignore
      }
      await loadUserScopedData(CURRENT_USER.id);
    } finally {
      setIsLoading(false);
    }
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <MarketplaceContext.Provider
      value={{
        currentUser,
        allUsers,
        switchActiveUser,
        updateCurrentUser,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        favorites,
        toggleFavorite,
        removeUnavailableFavorites,
        isFavorite,
        enquiries,
        addEnquiry,
        updateEnquiryStatus,
        notifications,
        unreadNotificationsCount,
        markNotificationRead,
        markAllNotificationsRead,
        searchTerm,
        setSearchTerm,
        resetToSampleData,
        refreshData,
        isLoading,
        apiError,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
