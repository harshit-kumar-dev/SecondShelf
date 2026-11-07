'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Package,
  CheckCircle,
  Clock,
  MessageSquare,
  ArrowUpRight,
  Plus,
  Check,
  X,
} from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

export default function DashboardPage() {
  const { products, currentUser, enquiries, updateEnquiryStatus } = useMarketplace();
  const [listingTab, setListingTab] = useState<'Available' | 'Reserved' | 'Sold'>('Available');

  const myListings = products.filter((p) => p.sellerId === currentUser.id);

  const activeListings = myListings.filter(
    (p) => p.status === 'Available' && !p.isDeactivated
  );
  const reservedListings = myListings.filter((p) => p.status === 'Reserved');
  const soldListings = myListings.filter((p) => p.status === 'Sold');

  const receivedEnquiries = enquiries.filter((e) => e.sellerId === currentUser.id);
  const pendingEnquiries = receivedEnquiries.filter((e) => e.status === 'Pending');

  const tabListings =
    listingTab === 'Available'
      ? activeListings
      : listingTab === 'Reserved'
      ? reservedListings
      : soldListings;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Seller & Student Dashboard</h1>
          <p className="page-subtitle">
            Overview of your active, reserved, and sold listings, buyer offers, and campus sales progress in Rupees (₹).
          </p>
        </div>
        <Link href="/create" className="btn-primary">
          <Plus size={16} />
          <span>New Listing</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#EFF6FF', color: '#1E3A8A' }}>
            <Package size={22} />
          </div>
          <div>
            <div className="stat-number">{activeListings.length}</div>
            <div className="stat-label">Active Listings</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#FEF3C7', color: '#B45309' }}>
            <Clock size={22} />
          </div>
          <div>
            <div className="stat-number">{reservedListings.length}</div>
            <div className="stat-label">Reserved Items</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#F1F5F9', color: '#475569' }}>
            <CheckCircle size={22} />
          </div>
          <div>
            <div className="stat-number">{soldListings.length}</div>
            <div className="stat-label">Sold Items</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#FEFCE8', color: '#CA8A04' }}>
            <MessageSquare size={22} />
          </div>
          <div>
            <div className="stat-number">{pendingEnquiries.length}</div>
            <div className="stat-label">Pending Offers</div>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Actionable Enquiries & Active/Reserved/Sold Listings */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '24px' }}>
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '14px',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#1E3A8A' }}>
              Received Enquiries & Pending Offers
            </h2>
            <Link href="/enquiries" style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600 }}>
              View all enquiries →
            </Link>
          </div>

          {receivedEnquiries.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {receivedEnquiries.slice(0, 5).map((enq) => (
                <div
                  key={enq.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0F172A' }}>
                        {enq.productTitle}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>
                        From <strong>{enq.buyerName}</strong> ({enq.buyerEmail})
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      {enq.offerPrice !== undefined ? (
                        <span style={{ fontWeight: 700, color: '#1E3A8A', fontSize: '14px' }}>
                          Offer: ₹{enq.offerPrice}
                        </span>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#64748B' }}>
                          Listed: ₹{enq.productPrice}
                        </span>
                      )}
                    </div>
                  </div>

                  <p
                    style={{
                      fontSize: '13px',
                      color: '#334155',
                      backgroundColor: '#FEFCE8',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '1px solid #FEF08A',
                      fontStyle: 'italic',
                    }}
                  >
                    &ldquo;{enq.message}&rdquo;
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '4px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor:
                          enq.status === 'Accepted'
                            ? '#dcfce7'
                            : enq.status === 'Rejected'
                            ? '#fee2e2'
                            : '#fef3c7',
                        color:
                          enq.status === 'Accepted'
                            ? '#166534'
                            : enq.status === 'Rejected'
                            ? '#991b1b'
                            : '#92400e',
                      }}
                    >
                      {enq.status.toUpperCase()}
                    </span>

                    {enq.status === 'Pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => updateEnquiryStatus(enq.id, 'Accepted')}
                          className="btn-primary"
                          style={{ padding: '4px 10px', fontSize: '12px' }}
                        >
                          <Check size={13} />
                          <span>Accept</span>
                        </button>
                        <button
                          onClick={() => updateEnquiryStatus(enq.id, 'Rejected')}
                          className="btn-danger"
                          style={{ padding: '4px 10px', fontSize: '12px' }}
                        >
                          <X size={13} />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                padding: '30px',
                textAlign: 'center',
                backgroundColor: '#F8FAFC',
                borderRadius: '8px',
                border: '1px dashed #E2E8F0',
                color: '#64748B',
                fontSize: '13px',
              }}
            >
              No buyer enquiries received yet. As campus peers make offers, they will appear here.
            </div>
          )}
        </div>

        {/* Right: Active / Reserved / Sold Listings by Status */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#1E3A8A' }}>
              My Listings by Status
            </h2>
            <Link href="/my-listings" style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600 }}>
              Manage all →
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
            {(['Available', 'Reserved', 'Sold'] as const).map((statusKey) => (
              <button
                key={statusKey}
                onClick={() => setListingTab(statusKey)}
                className={listingTab === statusKey ? 'btn-primary' : 'btn-outline'}
                style={{ padding: '5px 10px', fontSize: '12px' }}
              >
                {statusKey === 'Available'
                  ? `Active (${activeListings.length})`
                  : statusKey === 'Reserved'
                  ? `Reserved (${reservedListings.length})`
                  : `Sold (${soldListings.length})`}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tabListings.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: '#FFFFFF',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                }}
              >
                <img
                  src={item.images?.[0] || item.imageUrl || FALLBACK_IMAGE}
                  alt={item.title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                  style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    href={`/product/${item.id}`}
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      display: 'block',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: '#0F172A',
                    }}
                  >
                    {item.title}
                  </Link>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>
                    {item.isDeactivated ? 'Deactivated' : item.status} •{' '}
                    {item.listingType === 'Free' ? 'FREE' : `₹${item.price}`}
                  </div>
                </div>
                <Link
                  href={`/product/${item.id}`}
                  className="btn-outline"
                  style={{ padding: '6px 8px' }}
                >
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            ))}

            {tabListings.length === 0 && (
              <div
                style={{
                  padding: '30px',
                  textAlign: 'center',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '8px',
                  border: '1px dashed #E2E8F0',
                  color: '#64748B',
                  fontSize: '13px',
                }}
              >
                No {listingTab.toLowerCase()} listings right now.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
