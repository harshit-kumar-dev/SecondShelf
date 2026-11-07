'use client';

import React, { useState, useEffect, useCallback } from 'react';
import ProductCard from '@/components/ProductCard';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Product, ProductCategory, ProductCondition } from '@/types';
import { SlidersHorizontal, PackageOpen } from 'lucide-react';

export default function HomePage() {
  const { searchTerm, products: contextProducts, apiError } = useMarketplace();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [selectedListingType, setSelectedListingType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('Available');
  const [priceFilter, setPriceFilter] = useState<string>('All');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('newest');

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(true);

  const effectiveSort = searchTerm.trim() && sortBy === 'newest' ? 'relevance' : sortBy;

  const fetchListings = useCallback(async () => {
    setIsFetching(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (selectedCategory !== 'All') params.set('category', selectedCategory);
      if (selectedCondition !== 'All') params.set('condition', selectedCondition);
      if (selectedListingType !== 'All') params.set('listingType', selectedListingType);
      if (selectedStatus !== 'All') params.set('status', selectedStatus);
      if (priceFilter !== 'All') params.set('priceRange', priceFilter);
      if (minPrice.trim() !== '') params.set('minPrice', minPrice.trim());
      if (maxPrice.trim() !== '') params.set('maxPrice', maxPrice.trim());
      params.set('sort', effectiveSort);

      const res = await fetch(`/api/listings?${params.toString()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        setFilteredProducts(data.products ?? []);
      }
    } catch (err) {
      console.error('Failed to filter listings:', err);
    } finally {
      setIsFetching(false);
    }
  }, [
    searchTerm,
    selectedCategory,
    selectedCondition,
    selectedListingType,
    selectedStatus,
    priceFilter,
    minPrice,
    maxPrice,
    effectiveSort,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchListings, contextProducts]);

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

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedCondition('All');
    setSelectedListingType('All');
    setSelectedStatus('Available');
    setPriceFilter('All');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
  };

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

      {apiError && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '13px',
          }}
        >
          {apiError}
        </div>
      )}

      {/* Filter and Sort Bar */}
      <div className="filter-bar">
        <div className="filter-group">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: '#1E3A8A',
              fontWeight: 600,
              marginRight: '4px',
            }}
          >
            <SlidersHorizontal size={15} />
            <span>Filters:</span>
          </div>

          <select
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label="Availability filter"
          >
            <option value="Available">Status: Available</option>
            <option value="All">Status: All Listings</option>
            <option value="Reserved">Status: Reserved</option>
            <option value="Sold">Status: Sold</option>
          </select>

          <select
            className="filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Category filter"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            aria-label="Condition filter"
          >
            {conditions.map((cond) => (
              <option key={cond} value={cond}>
                Condition: {cond}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={selectedListingType}
            onChange={(e) => setSelectedListingType(e.target.value)}
            aria-label="Listing type filter"
          >
            <option value="All">Type: Any</option>
            <option value="For Sale">For Sale</option>
            <option value="Free">Free</option>
            <option value="Exchange">Exchange</option>
          </select>

          <select
            className="filter-select"
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            aria-label="Price range filter"
          >
            <option value="All">Price: Any</option>
            <option value="free">Free Items</option>
            <option value="under500">Under ₹500</option>
            <option value="500to1000">₹500 - ₹1,000</option>
            <option value="over1000">Over ₹1,000</option>
          </select>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <input
              type="number"
              min="0"
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="filter-select"
              style={{ width: '80px', padding: '6px 8px' }}
              aria-label="Minimum price"
            />
            <span style={{ color: '#94A3B8', fontSize: '12px' }}>-</span>
            <input
              type="number"
              min="0"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="filter-select"
              style={{ width: '80px', padding: '6px 8px' }}
              aria-label="Maximum price"
            />
          </div>
        </div>

        {/* Sort */}
        <div className="filter-group">
          <label style={{ fontSize: '13px', color: '#64748B' }}>Sort by:</label>
          <select
            className="filter-select"
            value={effectiveSort}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort listings"
          >
            <option value="relevance">Relevance</option>
            <option value="newest">Newest First</option>
            <option value="lowest">Lowest Price</option>
            <option value="highest">Highest Price</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {isFetching && filteredProducts.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#64748B',
            fontSize: '14px',
          }}
        >
          Loading campus listings from database...
        </div>
      ) : filteredProducts.length > 0 ? (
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
          <p
            style={{
              fontSize: '13px',
              color: '#64748B',
              maxWidth: '400px',
              margin: '0 auto 20px',
            }}
          >
            We couldn&apos;t find any products matching your filters or search term. Try resetting your filters.
          </p>
          <button onClick={resetFilters} className="btn-outline">
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
