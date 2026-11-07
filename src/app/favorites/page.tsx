'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Heart, Store, AlertTriangle, Trash2 } from 'lucide-react';

export default function FavoritesPage() {
  const { products, favorites, removeUnavailableFavorites, toggleFavorite } =
    useMarketplace();
  const [isCleaning, setIsCleaning] = useState(false);

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));
  const availableFavorites = favoriteProducts.filter(
    (p) => !p.isDeactivated && p.status === 'Available'
  );
  const unavailableFavorites = favoriteProducts.filter(
    (p) => p.isDeactivated || p.status !== 'Available'
  );

  const foundIds = new Set(favoriteProducts.map((p) => p.id));
  const missingIds = favorites.filter((id) => !foundIds.has(id));

  const handleCleanup = async () => {
    setIsCleaning(true);
    try {
      await removeUnavailableFavorites();
    } finally {
      setIsCleaning(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Saved Favorites</h1>
          <p className="page-subtitle">
            Items you have bookmarked for later. Availability updates automatically when sellers reserve, sell, or deactivate items.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {(unavailableFavorites.length > 0 || missingIds.length > 0) && (
            <button
              onClick={handleCleanup}
              className="btn-outline"
              disabled={isCleaning}
              style={{ fontSize: '12px' }}
            >
              <Trash2 size={14} />
              <span>{isCleaning ? 'Cleaning...' : 'Remove Unavailable'}</span>
            </button>
          )}
          <div style={{ fontSize: '13px', color: '#64748B' }}>
            <strong>{favorites.length}</strong> saved
          </div>
        </div>
      </div>

      {favorites.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* Available Saved Items */}
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#1E3A8A', marginBottom: '14px' }}>
              Available Now ({availableFavorites.length})
            </h2>
            {availableFavorites.length > 0 ? (
              <div className="product-grid">
                {availableFavorites.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div
                style={{
                  padding: '28px',
                  textAlign: 'center',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '8px',
                  border: '1px dashed #E2E8F0',
                  color: '#64748B',
                  fontSize: '13px',
                }}
              >
                None of your saved items are currently available.
              </div>
            )}
          </div>

          {/* Unavailable / Reserved / Sold / Deactivated Saved Items */}
          {(unavailableFavorites.length > 0 || missingIds.length > 0) && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '14px',
                  color: '#92400E',
                }}
              >
                <AlertTriangle size={18} />
                <h2 style={{ fontSize: '16px', fontWeight: 700 }}>
                  No Longer Available / Reserved ({unavailableFavorites.length + missingIds.length})
                </h2>
              </div>

              {unavailableFavorites.length > 0 && (
                <div className="product-grid">
                  {unavailableFavorites.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {missingIds.length > 0 && (
                <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {missingIds.map((id) => (
                    <div
                      key={id}
                      style={{
                        padding: '12px 16px',
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '13px',
                        color: '#991b1b',
                      }}
                    >
                      <span>A saved listing ({id}) was deleted by the seller.</span>
                      <button
                        onClick={() => toggleFavorite(id)}
                        className="btn-outline"
                        style={{ fontSize: '12px', padding: '4px 10px' }}
                      >
                        Dismiss
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: '#FEFCE8',
            borderRadius: '10px',
            border: '1px dashed #FEF08A',
          }}
        >
          <Heart size={44} style={{ color: '#EF4444', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600 }}>No favorites saved yet</h3>
          <p
            style={{
              fontSize: '13px',
              color: '#64748B',
              maxWidth: '400px',
              margin: '6px auto 20px',
            }}
          >
            Browse the marketplace and click the heart icon on any product card to bookmark it here.
          </p>
          <Link href="/" className="btn-primary">
            <Store size={16} />
            <span>Explore Marketplace</span>
          </Link>
        </div>
      )}
    </div>
  );
}
