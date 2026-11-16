'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, Enquiry } from '@/types';
import { CURRENT_USER, INITIAL_PRODUCTS, INITIAL_ENQUIRIES } from '@/data/sampleData';

interface MarketplaceContextType {
  currentUser: User;
  updateCurrentUser: (userData: Partial<User>) => void;
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'sellerId' | 'sellerName'>) => string;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  favorites: string[]; // List of product IDs
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  enquiries: Enquiry[];
  addEnquiry: (productId: string, message: string, offerPrice?: number) => void;
  updateEnquiryStatus: (enquiryId: string, status: 'Accepted' | 'Rejected') => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  resetToSampleData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'secondshelf_user_v1',
  PRODUCTS: 'secondshelf_products_v1',
  FAVORITES: 'secondshelf_favorites_v1',
  ENQUIRIES: 'secondshelf_enquiries_v1',
};

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(CURRENT_USER);
  const [products, setProducts] = useState<Product[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Initialize data from LocalStorage only once on client mount
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      } else {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(CURRENT_USER));
      }

      const storedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
        setProducts(INITIAL_PRODUCTS);
      }

      const storedFavs = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      } else {
        // Pre-fill a couple of favorites for nice initial demo
        const defaultFavs = ['prod_1', 'prod_7'];
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(defaultFavs));
        setFavorites(defaultFavs);
      }

      const storedEnquiries = localStorage.getItem(STORAGE_KEYS.ENQUIRIES);
      if (storedEnquiries) {
        setEnquiries(JSON.parse(storedEnquiries));
      } else {
        localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(INITIAL_ENQUIRIES));
        setEnquiries(INITIAL_ENQUIRIES);
      }
    } catch (e) {
      console.error('Failed to access localStorage:', e);
      // Fallback in memory
      setProducts(INITIAL_PRODUCTS);
      setEnquiries(INITIAL_ENQUIRIES);
      setFavorites(['prod_1', 'prod_7']);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync state changes to localStorage
  const updateCurrentUser = (userData: Partial<User>) => {
    setCurrentUser((prev) => {
      const updated = { ...prev, ...userData };
      try {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const addProduct = (newProdData: Omit<Product, 'id' | 'createdAt' | 'sellerId' | 'sellerName'>): string => {
    const newId = 'prod_' + Date.now();
    const newProduct: Product = {
      ...newProdData,
      id: newId,
      createdAt: new Date().toISOString(),
      sellerId: currentUser.id,
      sellerName: currentUser.name,
    };

    setProducts((prev) => {
      const updated = [newProduct, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    return newId;
  };

  const updateProduct = (id: string, productUpdates: Partial<Product>) => {
    setProducts((prev) => {
      const updated = prev.map((p) => (p.id === id ? { ...p, ...productUpdates } : p));
      try {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    // Also remove from favorites if deleted
    setFavorites((prev) => {
      const updatedFavs = prev.filter((favId) => favId !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updatedFavs));
      } catch (e) {
        console.error(e);
      }
      return updatedFavs;
    });
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const isFav = prev.includes(productId);
      const updated = isFav ? prev.filter((id) => id !== productId) : [...prev, productId];
      try {
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const isFavorite = (productId: string) => {
    return favorites.includes(productId);
  };

  const addEnquiry = (productId: string, message: string, offerPrice?: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const newEnquiry: Enquiry = {
      id: 'enq_' + Date.now(),
      productId: product.id,
      productTitle: product.title,
      productPrice: product.price,
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      buyerEmail: currentUser.email,
      sellerId: product.sellerId,
      message,
      offerPrice: offerPrice !== undefined && offerPrice > 0 ? offerPrice : undefined,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    setEnquiries((prev) => {
      const updated = [newEnquiry, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const updateEnquiryStatus = (enquiryId: string, status: 'Accepted' | 'Rejected') => {
    setEnquiries((prev) => {
      const updated = prev.map((enq) => (enq.id === enquiryId ? { ...enq, status } : enq));
      try {
        localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const resetToSampleData = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(CURRENT_USER));
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(['prod_1', 'prod_7']));
      localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(INITIAL_ENQUIRIES));
      setCurrentUser(CURRENT_USER);
      setProducts(INITIAL_PRODUCTS);
      setFavorites(['prod_1', 'prod_7']);
      setEnquiries(INITIAL_ENQUIRIES);
    } catch (e) {
      console.error(e);
    }
  };

  // If not yet mounted on client, render empty or children safely
  return (
    <MarketplaceContext.Provider
      value={{
        currentUser,
        updateCurrentUser,
        products: isLoaded ? products : INITIAL_PRODUCTS,
        addProduct,
        updateProduct,
        deleteProduct,
        favorites: isLoaded ? favorites : [],
        toggleFavorite,
        isFavorite,
        enquiries: isLoaded ? enquiries : INITIAL_ENQUIRIES,
        addEnquiry,
        updateEnquiryStatus,
        searchTerm,
        setSearchTerm,
        resetToSampleData,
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
