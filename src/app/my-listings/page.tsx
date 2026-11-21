'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Edit2, Trash2, Check, EyeOff, Eye, AlertCircle } from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ListingStatus } from '@/types';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

export default function MyListingsPage() {
  const { products, currentUser, updateProduct, deleteProduct } = useMarketplace();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<string>('');
  const [editTitle, setEditTitle] = useState<string>('');

  // Get current user's listings
  const myListings = products.filter((p) => p.sellerId === currentUser.id);

  const handleStartEdit = (product: any) => {
    setEditingId(product.id);
    setEditTitle(product.title);
    setEditPrice(product.price.toString());
  };

  const handleSaveEdit = (id: string) => {
    updateProduct(id, {
      title: editTitle,
      price: parseFloat(editPrice) || 0,
    });
    setEditingId(null);
  };

  const handleStatusChange = (id: string, status: ListingStatus) => {
    updateProduct(id, { status });
  };

  const handleToggleDeactivate = (id: string, currentStatus?: boolean) => {
    updateProduct(id, { isDeactivated: !currentStatus });
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteProduct(id);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Listings</h1>
          <p className="page-subtitle">
            Manage your items, update pricing in ₹, change availability status, or deactivate items.
          </p>
        </div>
        <Link href="/create" className="btn-primary">
          <Plus size={16} />
          <span>New Listing</span>
        </Link>
      </div>

      {myListings.length > 0 ? (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Image</th>
                <th>Item Details</th>
                <th>Price (₹)</th>
                <th>Status</th>
                <th>Visibility</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {myListings.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <tr key={item.id} style={{ opacity: item.isDeactivated ? 0.6 : 1 }}>
                    <td>
                      <img
                        src={item.imageUrl || FALLBACK_IMAGE}
                        alt={item.title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                        }}
                        style={{
                          width: '54px',
                          height: '54px',
                          borderRadius: '6px',
                          objectFit: 'cover',
                          border: '1px solid #ddd',
                        }}
                      />
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          className="form-input"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          style={{ padding: '6px 8px', fontSize: '13px' }}
                        />
                      ) : (
                        <div>
                          <Link
                            href={`/product/${item.id}`}
                            style={{ fontWeight: 600, color: '#0F172A', textDecoration: 'none' }}
                          >
                            {item.title}
                          </Link>
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                            {item.category} • Condition: {item.condition}
                          </div>
                        </div>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          className="form-input"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          style={{ width: '90px', padding: '6px 8px', fontSize: '13px' }}
                        />
                      ) : (
                        <span style={{ fontWeight: 700, color: '#1E3A8A' }}>
                          {item.listingType === 'Free' ? 'FREE' : `₹${item.price}`}
                        </span>
                      )}
                    </td>
                    <td>
                      {/* Availability status dropdown */}
                      <select
                        className="filter-select"
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value as ListingStatus)}
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          padding: '4px 8px',
                          backgroundColor:
                            item.status === 'Available'
                              ? '#dcfce7'
                              : item.status === 'Reserved'
                              ? '#fef3c7'
                              : '#f3f4f6',
                          color:
                            item.status === 'Available'
                              ? '#166534'
                              : item.status === 'Reserved'
                              ? '#b45309'
                              : '#4b5563',
                        }}
                      >
                        <option value="Available">Available</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Sold">Sold</option>
                      </select>
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: '12px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          color: item.isDeactivated ? '#9ca3af' : '#10b981',
                        }}
                      >
                        {item.isDeactivated ? (
                          <>
                            <EyeOff size={14} /> Deactivated
                          </>
                        ) : (
                          <>
                            <Eye size={14} /> Public
                          </>
                        )}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        {isEditing ? (
                          <button
                            onClick={() => handleSaveEdit(item.id)}
                            className="btn-primary"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                          >
                            <Check size={14} /> Save
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStartEdit(item)}
                            className="btn-outline"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            title="Quick Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                        )}

                        <button
                          onClick={() => handleToggleDeactivate(item.id, item.isDeactivated)}
                          className="btn-outline"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          title={item.isDeactivated ? 'Activate listing' : 'Deactivate listing'}
                        >
                          {item.isDeactivated ? <Eye size={13} /> : <EyeOff size={13} />}
                        </button>

                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="btn-danger"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          title="Delete item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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
          <AlertCircle size={40} style={{ color: '#EAB308', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '17px', fontWeight: 600 }}>You haven't listed any items yet</h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginTop: '4px', marginBottom: '16px' }}>
            Sell your old textbooks, stationery, or electronics to college peers in Rupees.
          </p>
          <Link href="/create" className="btn-primary">
            <Plus size={15} />
            <span>Create First Listing</span>
          </Link>
        </div>
      )}
    </div>
  );
}
