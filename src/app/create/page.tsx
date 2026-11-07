'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ProductCategory, ProductCondition, ListingType } from '@/types';

const PRESET_IMAGES = [
  {
    label: 'Textbook / Notes',
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Scientific Calculator',
    url: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Desk Lamp',
    url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Keyboard / Gadget',
    url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Drawing / Drafting Board',
    url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Notebooks / Pens',
    url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80',
  },
];

export default function CreateListingPage() {
  const router = useRouter();
  const { addProduct } = useMarketplace();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Books');
  const [condition, setCondition] = useState<ProductCondition>('Good');
  const [listingType, setListingType] = useState<ListingType>('For Sale');
  const [images, setImages] = useState<string[]>([PRESET_IMAGES[0].url]);
  const [newImageUrl, setNewImageUrl] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddImageUrl = (urlToAdd: string) => {
    const trimmed = urlToAdd.trim();
    if (!trimmed) return;
    if (images.includes(trimmed)) {
      setNewImageUrl('');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setNewImageUrl('');
    if (errors.images) {
      setErrors((prev) => ({ ...prev, images: '' }));
    }
  };

  const handleRemoveImage = (url: string) => {
    setImages((prev) => prev.filter((item) => item !== url));
  };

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

    if (images.length === 0) {
      errs.images = 'Add at least one image URL';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const parsedPrice =
        listingType === 'Free' ? 0 : Math.max(0, parseFloat(price) || 0);

      const newId = await addProduct({
        title: title.trim(),
        description: description.trim(),
        price: parsedPrice,
        category,
        condition,
        listingType,
        status: 'Available',
        images,
      });

      router.push(`/product/${newId}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to publish listing.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
            List textbooks, electronics, or college gear to sell, give away, or exchange in Rupees (₹).
          </p>
        </div>
      </div>

      <div className="form-card">
        {submitError && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '10px 14px',
              borderRadius: '6px',
              marginBottom: '16px',
              fontSize: '13px',
            }}
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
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
                Price (₹){' '}
                {listingType === 'Free'
                  ? '(Free Item)'
                  : listingType === 'Exchange'
                  ? '(Estimated Value Optional)'
                  : '*'}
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

          {/* Multiple Images */}
          <div className="form-group">
            <label className="form-label">Product Images ({images.length} added) *</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input
                type="url"
                className="form-input"
                placeholder="Paste image URL (https://...) and click Add"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
              />
              <button
                type="button"
                className="btn-outline"
                onClick={() => handleAddImageUrl(newImageUrl)}
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>
            {errors.images && <p className="error-text">{errors.images}</p>}

            <div style={{ marginTop: '8px' }}>
              <span
                style={{
                  fontSize: '12px',
                  color: '#64748B',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Quick add preset student photos:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {PRESET_IMAGES.map((preset, idx) => {
                  const selected = images.includes(preset.url);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        selected
                          ? handleRemoveImage(preset.url)
                          : handleAddImageUrl(preset.url)
                      }
                      className="btn-outline"
                      style={{
                        fontSize: '11px',
                        padding: '4px 8px',
                        backgroundColor: selected ? '#FEFCE8' : '#fff',
                        borderColor: selected ? '#EAB308' : '#E2E8F0',
                      }}
                    >
                      {selected ? `✓ ${preset.label}` : `+ ${preset.label}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {images.length > 0 && (
              <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    style={{
                      position: 'relative',
                      width: '88px',
                      borderRadius: '8px',
                      border: idx === 0 ? '2px solid #2563EB' : '1px solid #ddd',
                      overflow: 'hidden',
                      backgroundColor: '#F8FAFC',
                    }}
                  >
                    <img
                      src={url}
                      alt={`Listing preview ${idx + 1}`}
                      style={{ width: '88px', height: '76px', objectFit: 'cover', display: 'block' }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = PRESET_IMAGES[0].url;
                      }}
                    />
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '3px 6px',
                        fontSize: '10px',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <span style={{ fontWeight: 600, color: idx === 0 ? '#2563EB' : '#64748B' }}>
                        {idx === 0 ? 'Primary' : `#${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(url)}
                        title="Remove photo"
                        style={{ color: '#EF4444' }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              marginTop: '24px',
              borderTop: '1px solid #eee',
              paddingTop: '16px',
            }}
          >
            <button type="button" onClick={() => router.back()} className="btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
              style={{ padding: '10px 22px' }}
            >
              <PlusCircle size={16} />
              <span>{isSubmitting ? 'Publishing...' : 'Publish Listing'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
