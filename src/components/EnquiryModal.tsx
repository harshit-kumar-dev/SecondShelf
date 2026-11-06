'use client';

import React, { useState } from 'react';
import { X, Send } from 'lucide-react';
import { Product } from '@/types';
import { useMarketplace } from '@/context/MarketplaceContext';

interface EnquiryModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: () => void;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

export default function EnquiryModal({
  product,
  onClose,
  onSuccess,
}: EnquiryModalProps) {
  const { addEnquiry, currentUser } = useMarketplace();
  const [message, setMessage] = useState('');
  const [offerPrice, setOfferPrice] = useState<string>(
    product.price > 0 ? product.price.toString() : ''
  );
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please provide a short message to the seller.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const parsedOffer = offerPrice !== '' ? parseFloat(offerPrice) : undefined;
      const result = await addEnquiry(product.id, message.trim(), parsedOffer);
      if (!result.ok) {
        setError(result.error || 'Could not send enquiry.');
        return;
      }
      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 600 }}>Enquire About Item</h3>
          <button onClick={onClose} style={{ color: '#666' }}>
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            padding: '10px',
            backgroundColor: '#FEFCE8',
            borderRadius: '8px',
            marginBottom: '18px',
            border: '1px solid #FEF08A',
          }}
        >
          <img
            src={product.images?.[0] || product.imageUrl || FALLBACK_IMAGE}
            alt={product.title}
            onError={(e) => {
              (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
            }}
            style={{
              width: '50px',
              height: '50px',
              objectFit: 'cover',
              borderRadius: '4px',
            }}
          />
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px' }}>{product.title}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              Listed by <strong>{product.sellerName}</strong> for{' '}
              {product.listingType === 'Free' ? 'FREE' : `₹${product.price}`}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Offer Price (₹){' '}
              <span style={{ fontWeight: 400, color: '#737373' }}>Optional</span>
            </label>
            <input
              type="number"
              min="0"
              step="1"
              className="form-input"
              placeholder="e.g. 500"
              value={offerPrice}
              onChange={(e) => setOfferPrice(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Message to Seller *</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Hi! Is this still available? Can we meet on campus?"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError('');
              }}
            />
            {error && <p className="error-text">{error}</p>}
          </div>

          <div style={{ fontSize: '12px', color: '#737373', marginBottom: '16px' }}>
            Sender details: <strong>{currentUser.name}</strong> ({currentUser.email})
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={onClose} className="btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
            >
              <Send size={15} />
              <span>{isSubmitting ? 'Sending...' : 'Send Enquiry'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
