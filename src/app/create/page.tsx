'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ProductCategory, ProductCondition, ListingType } from '@/types';

// College-appropriate reliable student images
const PRESET_IMAGES = [
  { label: 'Textbook / Notes', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80' },
  { label: 'Scientific Calculator', url: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80' },
  { label: 'Desk Lamp', url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80' },
  { label: 'Keyboard / Gadget', url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80' },
  { label: 'Drawing / Drafting Board', url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80' },
  { label: 'Notebooks / Pens', url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80' },
];

export default function CreateListingPage() {
  const router = useRouter();
  const { addProduct } = useMarketplace();

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Books');
  const [condition, setCondition] = useState<ProductCondition>('Good');
  const [listingType, setListingType] = useState<ListingType>('For Sale');
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);

  // Form Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) {
      errs.title = 'Product name is required';
    } else if (title.trim().length < 3) {
      errs.title = 'Title must be at least 3 characters';
    }

    if (!description.trim()) {
      errs.description = 'Please provide a short description';
    }

    if (listingType === 'For Sale') {
      const numPrice = parseFloat(price);
      if (isNaN(numPrice) || numPrice < 0) {
        errs.price = 'Please enter a valid price in Rupees (or choose Free)';
      }
    }

    if (!imageUrl.trim()) {
      errs.imageUrl = 'Image URL is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const parsedPrice = listingType === 'Free' ? 0 : parseFloat(price) || 0;

    const newId = addProduct({
      title: title.trim(),
      description: description.trim(),
      price: parsedPrice,
      category,
      condition,
      listingType,
      status: 'Available',
      imageUrl: imageUrl.trim(),
    });

    router.push(`/product/${newId}`);
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '16px' }}>
        <button
          onClick={() => router.back()}
          className="btn-outline"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Create New Listing</h1>
          <p className="page-subtitle">
            List textbooks, electronics, or college gear to sell or pass on to fellow students in Rupees (₹).
          </p>
        </div>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          {/* Item Name */}
          <div className="form-group">
            <label className="form-label">Product Name / Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Stewart Calculus 8th Edition or Casio FX-991EX"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            {errors.title && <p className="error-text">{errors.title}</p>}
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Describe condition, notes, highlights, what course this is for, or campus pickup spot..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && <p className="error-text">{errors.description}</p>}
          </div>

          {/* Category & Condition */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
              >
                <option value="Books">Books</option>
                <option value="Electronics">Electronics</option>
                <option value="Furniture">Furniture</option>
                <option value="Stationery">Stationery</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Condition *</label>
              <select
                className="form-select"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ProductCondition)}
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
          </div>

          {/* Listing Type & Price */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Listing Type *</label>
              <select
                className="form-select"
                value={listingType}
                onChange={(e) => {
                  const val = e.target.value as ListingType;
                  setListingType(val);
                  if (val === 'Free') setPrice('0');
                }}
              >
                <option value="For Sale">For Sale</option>
                <option value="Free">Free / Give Away</option>
                <option value="Exchange">Exchange / Trade</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Price (₹) {listingType === 'Free' ? '(Free Item)' : '*'}
              </label>
              <input
                type="number"
                min="0"
                step="1"
                disabled={listingType === 'Free'}
                className="form-input"
                placeholder={listingType === 'Free' ? '0' : 'e.g. 450'}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              {errors.price && <p className="error-text">{errors.price}</p>}
            </div>
          </div>

          {/* Image URL & Preset Selection */}
          <div className="form-group">
            <label className="form-label">Product Image URL *</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input
                type="url"
                className="form-input"
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
            {errors.imageUrl && <p className="error-text">{errors.imageUrl}</p>}

            {/* Quick Presets */}
            <div style={{ marginTop: '8px' }}>
              <span style={{ fontSize: '12px', color: '#64748B', display: 'block', marginBottom: '6px' }}>
                Or select a preset student photo:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className="btn-outline"
                    style={{
                      fontSize: '11px',
                      padding: '4px 8px',
                      backgroundColor: imageUrl === preset.url ? '#FEFCE8' : '#fff',
                      borderColor: imageUrl === preset.url ? '#EAB308' : '#E2E8F0',
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Image Preview */}
            {imageUrl && (
              <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={imageUrl}
                  alt="Preview"
                  style={{ width: '80px', height: '80px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #ddd' }}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = PRESET_IMAGES[0].url;
                  }}
                />
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Image preview (shows how your listing looks on campus marketplace)
                </span>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" style={{ padding: '10px 22px' }}>
              <PlusCircle size={16} />
              <span>Publish Listing</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
