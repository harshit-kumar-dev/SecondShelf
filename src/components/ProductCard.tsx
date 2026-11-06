'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Images } from 'lucide-react';
import { Product } from '@/types';
import { useMarketplace } from '@/context/MarketplaceContext';

interface ProductCardProps {
  product: Product;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

export default function ProductCard({ product }: ProductCardProps) {
  const { isFavorite, toggleFavorite } = useMarketplace();
  const favorited = isFavorite(product.id);
  const primaryImage = product.images?.[0] || product.imageUrl || FALLBACK_IMAGE;
  const photoCount = product.images?.length ?? 1;

  const getStatusBadgeClass = (status: Product['status']) => {
    switch (status) {
      case 'Available':
        return 'status-available';
      case 'Reserved':
        return 'status-reserved';
      case 'Sold':
        return 'status-sold';
      default:
        return 'status-available';
    }
  };

  return (
    <div
      className="product-card"
      style={{
        opacity: product.isDeactivated || product.status === 'Sold' ? 0.82 : 1,
      }}
    >
      <div className="product-image-container">
        <Link href={`/product/${product.id}`}>
          <img
            src={primaryImage}
            alt={product.title}
            className="product-image"
            onError={(e) => {
              (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
            }}
          />
        </Link>

        {/* Status Badge */}
        <span
          className={`status-badge ${
            product.isDeactivated ? 'status-sold' : getStatusBadgeClass(product.status)
          }`}
        >
          {product.isDeactivated ? 'Deactivated' : product.status}
        </span>

        {photoCount > 1 && (
          <span
            style={{
              position: 'absolute',
              bottom: '8px',
              right: '8px',
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 7px',
              borderRadius: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Images size={12} />
            {photoCount}
          </span>
        )}

        {/* Heart Favorite Button */}
        <button
          className={`fav-btn ${favorited ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(product.id);
          }}
          title={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={16} fill={favorited ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-content">
        <div className="product-tag-row">
          <span className="pill-tag">{product.category}</span>
          <span className="pill-condition">{product.condition}</span>
          {product.listingType !== 'For Sale' && (
            <span
              className="pill-tag"
              style={{
                backgroundColor: '#FEF08A',
                borderColor: '#FACC15',
                color: '#854D0E',
              }}
            >
              {product.listingType}
            </span>
          )}
        </div>

        <Link href={`/product/${product.id}`}>
          <h3 className="product-title">{product.title}</h3>
        </Link>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div>
            {product.listingType === 'Free' ? (
              <span className="product-free">FREE</span>
            ) : (
              <span className="product-price">₹{product.price}</span>
            )}
          </div>
          <Link
            href={`/seller/${product.sellerId}`}
            className="product-seller"
            style={{ textDecoration: 'underline' }}
          >
            {product.sellerName}
          </Link>
        </div>
      </div>
    </div>
  );
}
