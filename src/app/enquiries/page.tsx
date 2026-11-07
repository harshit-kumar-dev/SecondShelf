'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Check, X, MessageSquare, Bell, History } from 'lucide-react';

export default function EnquiriesPage() {
  const {
    enquiries,
    currentUser,
    updateEnquiryStatus,
    notifications,
    markNotificationRead,
  } = useMarketplace();

  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const [responseDrafts, setResponseDrafts] = useState<Record<string, string>>({});
  const [reserveFlags, setReserveFlags] = useState<Record<string, boolean>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const receivedEnquiries = enquiries.filter((e) => e.sellerId === currentUser.id);
  const sentEnquiries = enquiries.filter((e) => e.buyerId === currentUser.id);
  const displayList = tab === 'received' ? receivedEnquiries : sentEnquiries;

  const unreadEnquiryNotifs = notifications.filter((n) => !n.isRead);

  const handleDecision = async (
    enquiryId: string,
    status: 'Accepted' | 'Rejected'
  ) => {
    setUpdatingId(enquiryId);
    try {
      await updateEnquiryStatus(
        enquiryId,
        status,
        responseDrafts[enquiryId] || '',
        status === 'Accepted' ? Boolean(reserveFlags[enquiryId]) : false
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Item Enquiries & Offers</h1>
          <p className="page-subtitle">
            Manage buyer negotiations, respond to campus offers in Rupees (₹), and track enquiry history.
          </p>
        </div>
      </div>

      {/* Unread Response Notifications Banner */}
      {unreadEnquiryNotifs.length > 0 && (
        <div
          style={{
            backgroundColor: '#EFF6FF',
            border: '1px solid #BFDBFE',
            borderRadius: '8px',
            padding: '14px 16px',
            marginBottom: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '13px', color: '#1E3A8A' }}>
            <Bell size={16} />
            <span>Recent Updates ({unreadEnquiryNotifs.length} unread)</span>
          </div>
          {unreadEnquiryNotifs.map((n) => (
            <div
              key={n.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                backgroundColor: '#FFFFFF',
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #DBEAFE',
                fontSize: '12px',
              }}
            >
              <div>
                <strong>{n.title}</strong> — {n.message}
              </div>
              <button
                onClick={() => markNotificationRead(n.id)}
                className="btn-outline"
                style={{ fontSize: '11px', padding: '4px 8px', flexShrink: 0 }}
              >
                Mark read
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid #E2E8F0',
          marginBottom: '20px',
        }}
      >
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
          {displayList.map((enq) => {
            const productUnavailable =
              enq.productDeleted ||
              enq.productIsDeactivated ||
              enq.productStatus === 'Sold';

            return (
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {enq.productDeleted ? (
                        <span style={{ fontSize: '15px', fontWeight: 600, color: '#64748B' }}>
                          {enq.productTitle} (Deleted)
                        </span>
                      ) : (
                        <Link
                          href={`/product/${enq.productId}`}
                          style={{
                            fontSize: '15px',
                            fontWeight: 600,
                            color: '#1E3A8A',
                            textDecoration: 'underline',
                          }}
                        >
                          {enq.productTitle}
                        </Link>
                      )}
                      {enq.productStatus && (
                        <span className="pill-condition" style={{ fontSize: '11px' }}>
                          Item: {enq.productIsDeactivated ? 'Deactivated' : enq.productStatus}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                      {tab === 'received' ? (
                        <>
                          From buyer: <strong>{enq.buyerName}</strong> ({enq.buyerEmail})
                        </>
                      ) : (
                        <>
                          Sent to seller <strong>{enq.sellerName || 'Seller'}</strong> for item listed at ₹{enq.productPrice}
                        </>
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

                {/* Buyer Message */}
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

                {/* Seller Response if present */}
                {enq.sellerResponse && (
                  <div
                    style={{
                      backgroundColor: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      padding: '10px 14px',
                      borderRadius: '6px',
                      fontSize: '13px',
                      color: '#166534',
                    }}
                  >
                    <strong>Seller Response:</strong> {enq.sellerResponse}
                  </div>
                )}

                {/* Status and Seller Action Controls */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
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

                  {tab === 'received' && enq.status === 'Pending' && !productUnavailable && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        marginTop: '4px',
                        paddingTop: '10px',
                        borderTop: '1px solid #F1F5F9',
                      }}
                    >
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Optional reply note for buyer (e.g. Meet at library at 4 PM)"
                        value={responseDrafts[enq.id] ?? ''}
                        onChange={(e) =>
                          setResponseDrafts((prev) => ({
                            ...prev,
                            [enq.id]: e.target.value,
                          }))
                        }
                        style={{ flex: 1, minWidth: '220px', padding: '6px 10px', fontSize: '12px' }}
                      />
                      <label
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '12px',
                          color: '#475569',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(reserveFlags[enq.id])}
                          onChange={(e) =>
                            setReserveFlags((prev) => ({
                              ...prev,
                              [enq.id]: e.target.checked,
                            }))
                          }
                        />
                        Mark item Reserved
                      </label>
                      <button
                        onClick={() => handleDecision(enq.id, 'Accepted')}
                        className="btn-primary"
                        disabled={updatingId === enq.id}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        <Check size={14} /> Accept Offer
                      </button>
                      <button
                        onClick={() => handleDecision(enq.id, 'Rejected')}
                        className="btn-danger"
                        disabled={updatingId === enq.id}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        <X size={14} /> Reject Offer
                      </button>
                    </div>
                  )}
                </div>

                {/* Enquiry History Timeline */}
                {enq.history && enq.history.length > 0 && (
                  <div
                    style={{
                      borderTop: '1px solid #F1F5F9',
                      paddingTop: '10px',
                      marginTop: '4px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#64748B',
                        marginBottom: '6px',
                      }}
                    >
                      <History size={12} />
                      <span>Enquiry History</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {enq.history.map((h, i) => (
                        <div key={i} style={{ fontSize: '11px', color: '#475569' }}>
                          <strong>{h.status}</strong> • {h.actorName}: {h.note}{' '}
                          <span style={{ color: '#94A3B8' }}>
                            ({new Date(h.timestamp).toLocaleString()})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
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
