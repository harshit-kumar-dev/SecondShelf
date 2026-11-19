'use client';

import React, { useState, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Heart, 
  Share2, 
  CheckCircle, 
  User as UserIcon, 
  MessageSquare
} from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import EnquiryModal from '@/components/EnquiryModal';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;
  const { products, isFavorite, toggleFavorite, currentUser } = useMarketplace();

  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const product = products.find((p) => p.id === productId);

  if (!product) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '60px 0' }}>
        <h2>Product not found</h2>
        <p style={{ color: '#64748B', marginTop: '8px', marginBottom: '20px' }}>
          This product may have been removed or does not exist.
        </p>
        <Link href="/" className="btn-primary">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const favorited = isFavorite(product.id);
  const isOwner = product.sellerId === currentUser.id;

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="page-container">
      {/* Back button */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => router.back()}
          className="btn-outline"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
      </div>

      {enquirySuccess && (
        <div
          style={{
            backgroundColor: '#e6f7ec',
            border: '1px solid #c2e9cd',
            color: '#1a6f37',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <CheckCircle size={18} />
          <span>Your enquiry was submitted successfully! The seller will review your offer.</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'start' }}>
        {/* Left Column: Image & Badge */}
        <div>
          <div
            style={{
              position: 'relative',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid #FEF08A',
              backgroundColor: '#FEFCE8',
              height: '420px',
            }}
          >
            <img
              src={product.imageUrl || FALLBACK_IMAGE}
              alt={product.title}
              onError={(e) => {
                (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
              }}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <span
              className={`status-badge status-${product.status.toLowerCase()}`}
              style={{ top: '16px', left: '16px', fontSize: '13px', padding: '5px 12px' }}
            >
              {product.status}
            </span>
          </div>
        </div>

        {/* Right Column: Info & Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <span className="pill-tag">{product.category}</span>
              <span className="pill-condition">Condition: {product.condition}</span>
              <span className="pill-tag" style={{ backgroundColor: '#FEFCE8', borderColor: '#FEF08A', color: '#1E3A8A' }}>
                Type: {product.listingType}
              </span>
            </div>

            <h1 style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.25, color: '#0F172A' }}>
              {product.title}
            </h1>

            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'baseline', gap: '10px' }}>
              {product.listingType === 'Free' ? (
                <span style={{ fontSize: '28px', fontWeight: 800, color: '#CA8A04' }}>FREE</span>
              ) : (
                <span style={{ fontSize: '32px', fontWeight: 800, color: '#1E3A8A' }}>
                  ₹{product.price}
                </span>
              )}
              {product.listingType === 'Exchange' && (
                <span style={{ fontSize: '13px', color: '#64748B' }}>(Open to exchanges)</span>
              )}
            </div>
          </div>

          {/* Description Section */}
          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#1E3A8A', marginBottom: '8px' }}>
              Description
            </h3>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#334155', whiteSpace: 'pre-wrap' }}>
              {product.description}
            </p>
          </div>

          {/* Seller Profile Preview Card */}
          <div
            style={{
              backgroundColor: '#FEFCE8',
              borderRadius: '8px',
              padding: '16px',
              border: '1px solid #FEF08A',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#854D0E', marginBottom: '8px' }}>
              SELLER INFORMATION
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: '#1E3A8A',
                    color: '#FEF08A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  {product.sellerName.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{product.sellerName}</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Campus Verified Student
                  </div>
                </div>
              </div>

              <Link href={`/seller/${product.sellerId}`} className="btn-outline" style={{ fontSize: '12px' }}>
                View Seller Profile
              </Link>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
            {!isOwner ? (
              <button
                onClick={() => setIsEnquiryOpen(true)}
                className="btn-yellow"
                disabled={product.status === 'Sold'}
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  padding: '12px 20px',
                  fontSize: '15px',
                  opacity: product.status === 'Sold' ? 0.5 : 1,
                  cursor: product.status === 'Sold' ? 'not-allowed' : 'pointer',
                }}
              >
                <MessageSquare size={18} />
                <span>{product.status === 'Sold' ? 'Item Already Sold' : 'Enquire Now / Make Offer'}</span>
              </button>
            ) : (
              <Link
                href="/my-listings"
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center', padding: '12px 20px', fontSize: '15px' }}
              >
                Manage This Listing
              </Link>
            )}

            <button
              onClick={() => toggleFavorite(product.id)}
              className="btn-outline"
              style={{
                padding: '12px 18px',
                color: favorited ? '#EF4444' : 'inherit',
                borderColor: favorited ? '#EF4444' : '#E2E8F0',
              }}
              title={favorited ? 'Remove from favorites' : 'Save to favorites'}
            >
              <Heart size={18} fill={favorited ? 'currentColor' : 'none'} />
              <span>{favorited ? 'Saved' : 'Save'}</span>
            </button>

            <button
              onClick={handleShare}
              className="btn-outline"
              style={{ padding: '12px 14px' }}
              title="Copy link"
            >
              <Share2 size={18} />
              {copiedLink && <span style={{ fontSize: '11px', color: '#10B981' }}>Copied!</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      {isEnquiryOpen && (
        <EnquiryModal
          product={product}
          onClose={() => setIsEnquiryOpen(false)}
          onSuccess={() => {
            setIsEnquiryOpen(false);
            setEnquirySuccess(true);
          }}
        />
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="page-container">Loading item details...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
