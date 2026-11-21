'use client';

import React from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Heart, Store } from 'lucide-react';

export default function FavoritesPage() {
  const { products, favorites } = useMarketplace();

  // Find all products that match favorite IDs
  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Saved Favorites</h1>
          <p className="page-subtitle">
            Items you have bookmarked for later. Check their live availability status here.
          </p>
        </div>
        <div style={{ fontSize: '13px', color: '#737373' }}>
          <strong>{favoriteProducts.length}</strong> items saved
        </div>
      </div>

      {favoriteProducts.length > 0 ? (
        <div className="product-grid">
          {favoriteProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: '#fafbf9',
            borderRadius: '10px',
            border: '1px dashed #cfdecf',
          }}
        >
          <Heart size={44} style={{ color: '#E87979', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600 }}>No favorites saved yet</h3>
          <p style={{ fontSize: '13px', color: '#737373', maxWidth: '400px', margin: '6px auto 20px' }}>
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
