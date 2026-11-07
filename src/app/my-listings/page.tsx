'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Edit2,
  Trash2,
  EyeOff,
  Eye,
  AlertCircle,
  History,
  X,
  Check,
} from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import type {
  ListingStatus,
  ListingType,
  Product,
  ProductCategory,
  ProductCondition,
} from '@/types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

export default function MyListingsPage() {
  const { products, currentUser, updateProduct, deleteProduct } = useMarketplace();

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCategory, setEditCategory] = useState<ProductCategory>('Books');
  const [editCondition, setEditCondition] = useState<ProductCondition>('Good');
  const [editListingType, setEditListingType] = useState<ListingType>('For Sale');
  const [editImagesText, setEditImagesText] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);

  const myListings = products.filter((p) => p.sellerId === currentUser.id);

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setEditTitle(product.title);
    setEditDescription(product.description);
    setEditPrice(product.price.toString());
    setEditCategory(product.category);
    setEditCondition(product.condition);
    setEditListingType(product.listingType);
    setEditImagesText((product.images?.length ? product.images : [product.imageUrl]).join('\n'));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setIsSavingEdit(true);
    try {
      const parsedImages = editImagesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await updateProduct(editingProduct.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        price: editListingType === 'Free' ? 0 : Math.max(0, parseFloat(editPrice) || 0),
        category: editCategory,
        condition: editCondition,
        listingType: editListingType,
        images: parsedImages.length > 0 ? parsedImages : [FALLBACK_IMAGE],
      });
      setEditingProduct(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleStatusChange = async (id: string, status: ListingStatus) => {
    await updateProduct(id, { status });
  };

  const handleToggleDeactivate = async (id: string, currentStatus?: boolean) => {
    await updateProduct(id, { isDeactivated: !currentStatus });
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      await deleteProduct(id);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Listings</h1>
          <p className="page-subtitle">
            Edit item details, update pricing in ₹, mark as Available/Reserved/Sold, deactivate, or review history.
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
              {myListings.map((item) => (
                <tr key={item.id} style={{ opacity: item.isDeactivated ? 0.6 : 1 }}>
                  <td>
                    <img
                      src={item.images?.[0] || item.imageUrl || FALLBACK_IMAGE}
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
                    <div>
                      <Link
                        href={`/product/${item.id}`}
                        style={{ fontWeight: 600, color: '#0F172A', textDecoration: 'none' }}
                      >
                        {item.title}
                      </Link>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        {item.category} • {item.condition} • {item.listingType}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700, color: '#1E3A8A' }}>
                      {item.listingType === 'Free' ? 'FREE' : `₹${item.price}`}
                    </span>
                  </td>
                  <td>
                    <select
                      className="filter-select"
                      value={item.status}
                      onChange={(e) =>
                        handleStatusChange(item.id, e.target.value as ListingStatus)
                      }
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
                      <button
                        onClick={() => openEditModal(item)}
                        className="btn-outline"
                        style={{ padding: '6px 10px', fontSize: '12px' }}
                        title="Edit full listing"
                      >
                        <Edit2 size={13} />
                      </button>

                      <button
                        onClick={() => setHistoryProduct(item)}
                        className="btn-outline"
                        style={{ padding: '6px 10px', fontSize: '12px' }}
                        title="View listing history"
                      >
                        <History size={13} />
                      </button>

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
              ))}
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
          <h3 style={{ fontSize: '17px', fontWeight: 600 }}>
            You haven&apos;t listed any items yet
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginTop: '4px', marginBottom: '16px' }}>
            Sell your old textbooks, stationery, or electronics to college peers in Rupees.
          </p>
          <Link href="/create" className="btn-primary">
            <Plus size={15} />
            <span>Create First Listing</span>
          </Link>
        </div>
      )}

      {/* Full Edit Modal */}
      {editingProduct && (
        <div className="modal-overlay" onClick={() => setEditingProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Edit Listing</h3>
              <button onClick={() => setEditingProduct(null)} style={{ color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  className="form-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  minLength={3}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as ProductCategory)}
                  >
                    <option value="Books">Books</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Stationery">Stationery</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Condition</label>
                  <select
                    className="form-select"
                    value={editCondition}
                    onChange={(e) => setEditCondition(e.target.value as ProductCondition)}
                  >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Listing Type</label>
                  <select
                    className="form-select"
                    value={editListingType}
                    onChange={(e) => {
                      const val = e.target.value as ListingType;
                      setEditListingType(val);
                      if (val === 'Free') setEditPrice('0');
                    }}
                  >
                    <option value="For Sale">For Sale</option>
                    <option value="Free">Free</option>
                    <option value="Exchange">Exchange</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    disabled={editListingType === 'Free'}
                    className="form-input"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URLs (one per line)</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={editImagesText}
                  onChange={(e) => setEditImagesText(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={isSavingEdit}>
                  <Check size={15} />
                  <span>{isSavingEdit ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyProduct && (
        <div className="modal-overlay" onClick={() => setHistoryProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Listing History</h3>
                <p style={{ fontSize: '12px', color: '#64748B' }}>{historyProduct.title}</p>
              </div>
              <button onClick={() => setHistoryProduct(null)} style={{ color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            {historyProduct.history && historyProduct.history.length > 0 ? (
              <div className="history-timeline">
                {[...historyProduct.history].reverse().map((h, idx) => (
                  <div key={idx} className="history-item">
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                      {h.action}
                    </div>
                    <div style={{ fontSize: '12px', color: '#475569' }}>{h.details}</div>
                    <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                      {new Date(h.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: '#64748B' }}>No history entries recorded yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
