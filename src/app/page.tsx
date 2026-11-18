'use client';

import React, { useState, useMemo } from 'react';
import ProductCard from '@/components/ProductCard';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ProductCategory, ProductCondition } from '@/types';
import { SlidersHorizontal, PackageOpen } from 'lucide-react';

export default function HomePage() {
  const { products, searchTerm } = useMarketplace();

  // Filters state
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [priceFilter, setPriceFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      // Exclude deactivated listings from public marketplace
      .filter((p) => !p.isDeactivated)
      .filter((p) => {
        // Search filter: title and description
        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(query);
          const matchDesc = p.description.toLowerCase().includes(query);
          if (!matchTitle && !matchDesc) return false;
        }

        // Category filter
        if (selectedCategory !== 'All' && p.category !== selectedCategory) {
          return false;
        }

        // Condition filter
        if (selectedCondition !== 'All' && p.condition !== selectedCondition) {
          return false;
        }

        // Price filter in Rupees
        if (priceFilter === 'under500') {
          return p.price <= 500;
        } else if (priceFilter === '500to1000') {
          return p.price > 500 && p.price <= 1000;
        } else if (priceFilter === 'over1000') {
          return p.price > 1000;
        } else if (priceFilter === 'free') {
          return p.listingType === 'Free' || p.price === 0;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'lowest') {
          return a.price - b.price;
        } else if (sortBy === 'highest') {
          return b.price - a.price;
        } else {
          // Newest first by default
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  }, [products, searchTerm, selectedCategory, selectedCondition, priceFilter, sortBy]);

  const categories: (ProductCategory | 'All')[] = [
    'All',
    'Books',
    'Electronics',
    'Furniture',
    'Stationery',
    'Other',
  ];

  const conditions: (ProductCondition | 'All')[] = [
    'All',
    'New',
    'Like New',
    'Good',
    'Fair',
  ];

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Marketplace</h1>
          <p className="page-subtitle">
            Find, buy and re-home pre-loved student gear at student-friendly prices.
          </p>
        </div>
        <div style={{ fontSize: '13px', color: '#64748B', fontWeight: 500 }}>
          Showing <strong>{filteredProducts.length}</strong> items
        </div>
      </div>

      {/* Filter and Sort Bar */}
      <div className="filter-bar">
        <div className="filter-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#1E3A8A', fontWeight: 600, marginRight: '4px' }}>
            <SlidersHorizontal size={15} />
            <span>Filters:</span>
          </div>

          {/* Category */}
          <select
            className="filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>

          {/* Condition */}
          <select
            className="filter-select"
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
          >
            {conditions.map((cond) => (
              <option key={cond} value={cond}>
                Condition: {cond}
              </option>
            ))}
          </select>

          {/* Price Range in Rupees */}
          <select
            className="filter-select"
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
          >
            <option value="All">Price: Any</option>
            <option value="free">Free Items</option>
            <option value="under500">Under ₹500</option>
            <option value="500to1000">₹500 - ₹1,000</option>
            <option value="over1000">Over ₹1,000</option>
          </select>
        </div>

        {/* Sort */}
        <div className="filter-group">
          <label style={{ fontSize: '13px', color: '#64748B' }}>Sort by:</label>
          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="lowest">Lowest Price</option>
            <option value="highest">Highest Price</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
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
          <PackageOpen size={48} style={{ color: '#EAB308', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>
            No listings found
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '400px', margin: '0 auto 20px' }}>
            We couldn't find any products matching your filters or search term. Try resetting your filters.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSelectedCondition('All');
              setPriceFilter('All');
              setSortBy('newest');
            }}
            className="btn-outline"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
