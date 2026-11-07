'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Package, MapPin, Clock, Mail, Phone } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { Product, User } from '@/types';

function SellerProfileContent() {
  const params = useParams();
  const router = useRouter();
  const sellerId = params?.id as string;

  const [seller, setSeller] = useState<User | null>(null);
  const [sellerProducts, setSellerProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sellerId) return;
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const [userRes, listingsRes] = await Promise.all([
          fetch(`/api/users?userId=${encodeURIComponent(sellerId)}`, {
            cache: 'no-store',
          }),
          fetch(`/api/listings?sellerId=${encodeURIComponent(sellerId)}`, {
            cache: 'no-store',
          }),
        ]);
        const userJson = userRes.ok ? await userRes.json() : null;
        const listingsJson = listingsRes.ok ? await listingsRes.json() : null;
        if (!cancelled) {
          setSeller(userJson?.user ?? null);
          setSellerProducts(listingsJson?.products ?? []);
        }
      } catch (err) {
        console.error('Failed to load seller profile:', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sellerId]);

  if (isLoading) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '60px 0', color: '#64748B' }}>
        Loading seller details...
      </div>
    );
  }

  const sellerName = seller?.name || sellerProducts[0]?.sellerName || 'Campus Student';
  const activeListings = sellerProducts.filter((p) => p.status === 'Available');
  const otherListings = sellerProducts.filter((p) => p.status !== 'Available');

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

      {/* Seller Header Profile Card */}
      <div
        style={{
          backgroundColor: '#FEFCE8',
          border: '1px solid #FEF08A',
          borderRadius: '10px',
          padding: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          {seller?.avatarUrl ? (
            <img
              src={seller.avatarUrl}
              alt={sellerName}
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid #1E3A8A',
              }}
            />
          ) : (
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#1E3A8A',
                color: '#FEF08A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: 700,
              }}
            >
              {sellerName.charAt(0)}
            </div>
          )}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '20px', fontWeight: 700 }}>{sellerName}</h1>
              <span
                style={{
                  backgroundColor: '#10B981',
                  color: '#fff',
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '2px 7px',
                  borderRadius: '12px',
                }}
              >
                Verified Student
              </span>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
              {seller?.college || 'Campus Student'}
              {seller?.department ? ` • ${seller.department}` : ''}
              {seller?.joinedDate ? ` • Joined ${seller.joinedDate}` : ''}
            </p>
            {seller?.bio && (
              <p style={{ fontSize: '12px', color: '#64748B', marginTop: '4px', fontStyle: 'italic' }}>
                &ldquo;{seller.bio}&rdquo;
              </p>
            )}
            <div style={{ fontSize: '12px', color: '#1E3A8A', fontWeight: 600, marginTop: '6px' }}>
              {activeListings.length} active listing{activeListings.length === 1 ? '' : 's'}
            </div>
          </div>
        </div>

        {/* Contact Preferences Box */}
        {seller?.contactPreferences && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #FEF08A',
              borderRadius: '8px',
              padding: '14px 16px',
              minWidth: '260px',
              fontSize: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ fontWeight: 700, color: '#854D0E', marginBottom: '2px' }}>
              SELLER CONTACT PREFERENCES
            </div>
            <div>
              <strong>Preferred:</strong> {seller.contactPreferences.preferredMethod}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={13} color="#1E3A8A" />
              <span>{seller.contactPreferences.meetupSpot}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={13} color="#1E3A8A" />
              <span>{seller.contactPreferences.availableHours}</span>
            </div>
            {seller.contactPreferences.showEmail && seller.email && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={13} color="#1E3A8A" />
                <span>{seller.email}</span>
              </div>
            )}
            {seller.contactPreferences.showPhone && seller.phone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Phone size={13} color="#1E3A8A" />
                <span>{seller.phone}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Listings */}
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', color: '#1E3A8A' }}>
          Active Listings by {sellerName} ({activeListings.length})
        </h2>

        {activeListings.length > 0 ? (
          <div className="product-grid">
            {activeListings.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '40px',
              textAlign: 'center',
              backgroundColor: '#F9FAFB',
              borderRadius: '8px',
              border: '1px dashed #E5E7EB',
              color: '#737373',
            }}
          >
            <Package size={36} style={{ color: '#1E3A8A', margin: '0 auto 8px' }} />
            No active listings found for this student.
          </div>
        )}
      </div>

      {/* Reserved / Sold Past Listings */}
      {otherListings.length > 0 && (
        <div style={{ marginTop: '36px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: '#64748B' }}>
            Reserved & Sold History ({otherListings.length})
          </h2>
          <div className="product-grid">
            {otherListings.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SellerProfilePage() {
  return (
    <Suspense fallback={<div className="page-container">Loading seller details...</div>}>
      <SellerProfileContent />
    </Suspense>
  );
}
