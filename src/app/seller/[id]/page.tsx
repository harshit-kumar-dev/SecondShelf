'use client';

import React, { Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package } from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';
import ProductCard from '@/components/ProductCard';

function SellerProfileContent() {
  const params = useParams();
  const router = useRouter();
  const sellerId = params?.id as string;
  const { products, currentUser } = useMarketplace();

  const isSelf = sellerId === currentUser.id;
  const sellerProducts = products.filter((p) => p.sellerId === sellerId);
  const sellerName = sellerProducts[0]?.sellerName || (isSelf ? currentUser.name : 'Campus Student');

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
          backgroundColor: '#F0F9F2',
          border: '1px solid #dceede',
          borderRadius: '10px',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: '#86B393',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            fontWeight: 700,
          }}
        >
          {sellerName.charAt(0)}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
          <p style={{ fontSize: '13px', color: '#555', marginTop: '2px' }}>
            Active Student Seller on SecondShelf • St. Xavier Engineering College
          </p>
          <div style={{ fontSize: '12px', color: '#737373', marginTop: '4px' }}>
            <strong>{sellerProducts.length}</strong> total items listed
          </div>
        </div>
      </div>

      {/* Seller's Products */}
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
          Listings by {sellerName}
        </h2>

        {sellerProducts.length > 0 ? (
          <div className="product-grid">
            {sellerProducts.map((p) => (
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
            <Package size={36} style={{ color: '#86B393', margin: '0 auto 8px' }} />
            No active listings found for this student.
          </div>
        )}
      </div>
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
