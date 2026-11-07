'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Heart,
  Share2,
  CheckCircle,
  MessageSquare,
  MapPin,
  Clock,
  Mail,
  Phone,
  AlertTriangle,
  History,
} from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import EnquiryModal from '@/components/EnquiryModal';
import ProductCard from '@/components/ProductCard';
import type { Product, User } from '@/types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;
  const { isFavorite, toggleFavorite, currentUser } = useMarketplace();

  const [product, setProduct] = useState<Product | null>(null);
  const [seller, setSeller] = useState<User | null>(null);
  const [sellerActiveCount, setSellerActiveCount] = useState<number>(0);
  const [similarListings, setSimilarListings] = useState<Product[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/listings/${encodeURIComponent(productId)}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          if (!cancelled) setProduct(null);
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setProduct(data.product ?? null);
          setSeller(data.seller ?? null);
          setSellerActiveCount(data.sellerActiveCount ?? 0);
          setSimilarListings(data.similarListings ?? []);
          setActiveImageIdx(0);
        }
      } catch (err) {
        console.error('Failed to fetch product detail:', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId, enquirySuccess]);

  if (isLoading) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '60px 0', color: '#64748B' }}>
        Loading item details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '60px 0' }}>
        <h2>Product not found</h2>
        <p style={{ color: '#64748B', marginTop: '8px', marginBottom: '20px' }}>
          This listing may have been deleted or does not exist.
        </p>
        <Link href="/" className="btn-primary">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const favorited = isFavorite(product.id);
  const isOwner = product.sellerId === currentUser.id;
  const isUnavailable = Boolean(product.isDeactivated) || product.status === 'Sold';
  const images = product.images?.length ? product.images : [product.imageUrl || FALLBACK_IMAGE];
  const mainImage = images[activeImageIdx] || images[0] || FALLBACK_IMAGE;

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="page-container">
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
          <span>Your enquiry was submitted! The seller has been notified.</span>
        </div>
      )}

      {(isUnavailable || product.status === 'Reserved') && (
        <div
          style={{
            backgroundColor: isUnavailable ? '#fef2f2' : '#fef3c7',
            border: `1px solid ${isUnavailable ? '#fecaca' : '#fde68a'}`,
            color: isUnavailable ? '#991b1b' : '#92400e',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          <AlertTriangle size={18} />
          <span>
            {product.isDeactivated
              ? 'This listing has been deactivated by the seller and is no longer available.'
              : product.status === 'Sold'
              ? 'This item has already been sold. Check similar listings below!'
              : 'This item is currently reserved for a buyer, though you can still enquire in case it becomes available.'}
          </span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'start' }}>
        {/* Left Column: Image Gallery */}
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
              src={mainImage}
              alt={product.title}
              onError={(e) => {
                (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
              }}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <span
              className={`status-badge ${
                product.isDeactivated
                  ? 'status-sold'
                  : `status-${product.status.toLowerCase()}`
              }`}
              style={{ top: '16px', left: '16px', fontSize: '13px', padding: '5px 12px' }}
            >
              {product.isDeactivated ? 'Deactivated' : product.status}
            </span>
          </div>

          {images.length > 1 && (
            <div className="thumb-strip">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`thumb-btn ${idx === activeImageIdx ? 'active' : ''}`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.title} view ${idx + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Info, Seller Contact Preferences, History & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <span className="pill-tag">{product.category}</span>
              <span className="pill-condition">Condition: {product.condition}</span>
              <span
                className="pill-tag"
                style={{ backgroundColor: '#FEFCE8', borderColor: '#FEF08A', color: '#1E3A8A' }}
              >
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

          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#1E3A8A', marginBottom: '8px' }}>
              Description
            </h3>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#334155', whiteSpace: 'pre-wrap' }}>
              {product.description}
            </p>
          </div>

          {/* Seller Information & Contact Preferences Card */}
          <div
            style={{
              backgroundColor: '#FEFCE8',
              borderRadius: '8px',
              padding: '16px',
              border: '1px solid #FEF08A',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#854D0E', marginBottom: '10px' }}>
              SELLER INFORMATION & CONTACT PREFERENCES
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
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
                    {seller?.college || 'Campus Verified Student'}
                    {seller?.department ? ` • ${seller.department}` : ''}
                  </div>
                  <div style={{ fontSize: '11px', color: '#1E3A8A', fontWeight: 600, marginTop: '2px' }}>
                    {sellerActiveCount} active listing{sellerActiveCount === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              <Link href={`/seller/${product.sellerId}`} className="btn-outline" style={{ fontSize: '12px' }}>
                View Seller Profile
              </Link>
            </div>

            {seller?.contactPreferences && (
              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '12px',
                  borderTop: '1px solid #FEF08A',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                  fontSize: '12px',
                  color: '#334155',
                }}
              >
                <div>
                  <strong>Preferred Contact:</strong> {seller.contactPreferences.preferredMethod}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={13} color="#1E3A8A" />
                  <span>{seller.contactPreferences.meetupSpot}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={13} color="#1E3A8A" />
                  <span>{seller.contactPreferences.availableHours}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {seller.contactPreferences.showEmail && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={12} color="#1E3A8A" />
                      {seller.email}
                    </span>
                  )}
                  {seller.contactPreferences.showPhone && seller.phone && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={12} color="#1E3A8A" />
                      {seller.phone}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
            {!isOwner ? (
              <button
                onClick={() => setIsEnquiryOpen(true)}
                className="btn-yellow"
                disabled={isUnavailable}
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  padding: '12px 20px',
                  fontSize: '15px',
                  opacity: isUnavailable ? 0.5 : 1,
                  cursor: isUnavailable ? 'not-allowed' : 'pointer',
                }}
              >
                <MessageSquare size={18} />
                <span>
                  {product.isDeactivated
                    ? 'Listing Deactivated'
                    : product.status === 'Sold'
                    ? 'Item Already Sold'
                    : 'Enquire Now / Make Offer'}
                </span>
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

          {/* Listing History */}
          {product.history && product.history.length > 0 && (
            <div
              style={{
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '16px',
                backgroundColor: '#F8FAFC',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1E3A8A',
                  marginBottom: '12px',
                }}
              >
                <History size={15} />
                <span>Listing History</span>
              </div>
              <div className="history-timeline">
                {[...product.history].reverse().map((entry, idx) => (
                  <div key={idx} className="history-item">
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>
                      {entry.action} — <span style={{ fontWeight: 400 }}>{entry.details}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>
                      {new Date(entry.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Similar Listings */}
      {similarListings.length > 0 && (
        <section style={{ marginTop: '44px', paddingTop: '28px', borderTop: '1px solid #E2E8F0' }}>
          <div style={{ marginBottom: '18px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#1E3A8A' }}>
              Similar Listings You Might Like
            </h2>
            <p style={{ fontSize: '13px', color: '#64748B' }}>
              Related {product.category.toLowerCase()} and campus items currently available.
            </p>
          </div>
          <div className="product-grid">
            {similarListings.map((sim) => (
              <ProductCard key={sim.id} product={sim} />
            ))}
          </div>
        </section>
      )}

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
