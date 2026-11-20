'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Check, X, MessageSquare } from 'lucide-react';

export default function EnquiriesPage() {
  const { enquiries, currentUser, updateEnquiryStatus } = useMarketplace();
  const [tab, setTab] = useState<'received' | 'sent'>('received');

  // Enquiries received by current user (as seller)
  const receivedEnquiries = enquiries.filter((e) => e.sellerId === currentUser.id);

  // Enquiries sent by current user (as buyer)
  const sentEnquiries = enquiries.filter((e) => e.buyerId === currentUser.id);

  const displayList = tab === 'received' ? receivedEnquiries : sentEnquiries;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Item Enquiries & Offers</h1>
          <p className="page-subtitle">
            Manage buyer negotiations, respond to campus offers in Rupees (₹), or check the status of your enquiries.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', marginBottom: '20px' }}>
        <button
          onClick={() => setTab('received')}
          style={{
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: 700,
            borderBottom: tab === 'received' ? '3px solid #1E3A8A' : '3px solid transparent',
            color: tab === 'received' ? '#1E3A8A' : '#64748B',
          }}
        >
          Received Enquiries ({receivedEnquiries.length})
        </button>

        <button
          onClick={() => setTab('sent')}
          style={{
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: 700,
            borderBottom: tab === 'sent' ? '3px solid #1E3A8A' : '3px solid transparent',
            color: tab === 'sent' ? '#1E3A8A' : '#64748B',
          }}
        >
          My Sent Enquiries ({sentEnquiries.length})
        </button>
      </div>

      {/* Enquiries List */}
      {displayList.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {displayList.map((enq) => (
            <div
              key={enq.id}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Link
                    href={`/product/${enq.productId}`}
                    style={{ fontSize: '15px', fontWeight: 600, color: '#1E3A8A', textDecoration: 'underline' }}
                  >
                    {enq.productTitle}
                  </Link>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    {tab === 'received' ? (
                      <>From buyer: <strong>{enq.buyerName}</strong> ({enq.buyerEmail})</>
                    ) : (
                      <>Sent to seller for item listed at ₹{enq.productPrice}</>
                    )}
                    {' • '}
                    {new Date(enq.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  {enq.offerPrice !== undefined ? (
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E3A8A' }}>
                      Offered: ₹{enq.offerPrice}
                    </div>
                  ) : (
                    <div style={{ fontSize: '13px', color: '#64748B' }}>General Enquiry</div>
                  )}
                </div>
              </div>

              {/* Message bubble */}
              <div
                style={{
                  backgroundColor: '#FEFCE8',
                  border: '1px solid #FEF08A',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  lineHeight: 1.5,
                  color: '#334155',
                }}
              >
                {enq.message}
              </div>

              {/* Footer status and action controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>Status:</span>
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
                </div>

                {tab === 'received' && enq.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => updateEnquiryStatus(enq.id, 'Accepted')}
                      className="btn-primary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <Check size={14} /> Accept Offer
                    </button>
                    <button
                      onClick={() => updateEnquiryStatus(enq.id, 'Rejected')}
                      className="btn-danger"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <X size={14} /> Reject Offer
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
            padding: '40px',
            textAlign: 'center',
            backgroundColor: '#FEFCE8',
            borderRadius: '10px',
            border: '1px dashed #FEF08A',
            color: '#64748B',
          }}
        >
          <MessageSquare size={36} style={{ color: '#EAB308', margin: '0 auto 10px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600 }}>No enquiries in this tab</h3>
          <p style={{ fontSize: '13px', marginTop: '4px' }}>
            {tab === 'received'
              ? 'When buyers send you a message or offer on your items, they will appear here.'
              : 'Browse products on the marketplace and click "Enquire Now" to contact sellers.'}
          </p>
        </div>
      )}
    </div>
  );
}
