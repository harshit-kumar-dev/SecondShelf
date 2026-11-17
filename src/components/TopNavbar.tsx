'use client';

import React from 'react';
import Link from 'next/link';
import { Search, Plus, RotateCcw } from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';

export default function TopNavbar() {
  const { searchTerm, setSearchTerm, currentUser, resetToSampleData } = useMarketplace();

  return (
    <header className="top-navbar">
      <div className="search-box">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search books, calculators, desks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')} 
            style={{ fontSize: '11px', color: '#999', cursor: 'pointer' }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="navbar-actions">
        <button
          onClick={() => {
            if (confirm('Reset all demo data back to default sample items?')) {
              resetToSampleData();
            }
          }}
          className="btn-outline"
          title="Reset sample data"
        >
          <RotateCcw size={14} />
          <span>Reset Demo</span>
        </button>

        <Link href="/create" className="btn-primary">
          <Plus size={16} />
          <span>Sell Item</span>
        </Link>

        <Link href="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img
            src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
            alt="Profile"
            style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #ddd' }}
          />
        </Link>
      </div>
    </header>
  );
}
