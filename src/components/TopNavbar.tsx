'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus, RotateCcw, Bell, CheckCheck } from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';

export default function TopNavbar() {
  const router = useRouter();
  const {
    searchTerm,
    setSearchTerm,
    currentUser,
    allUsers,
    switchActiveUser,
    resetToSampleData,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useMarketplace();

  const [notifOpen, setNotifOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="top-navbar">
      <div className="search-box">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search books, calculators, desks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            style={{ fontSize: '11px', color: '#999', cursor: 'pointer' }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="navbar-actions">
        {/* Demo Student Switcher (since auth is not required) */}
        <select
          aria-label="Switch active student account"
          title="Switch active student profile to test buyer/seller workflows"
          className="user-switcher"
          value={currentUser.id}
          onChange={(e) => switchActiveUser(e.target.value)}
        >
          {allUsers.map((u) => (
            <option key={u.id} value={u.id}>
              Viewing as: {u.name}
            </option>
          ))}
        </select>

        {/* Notifications Bell */}
        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={17} />
            {unreadNotificationsCount > 0 && (
              <span className="icon-btn-badge">{unreadNotificationsCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-dropdown">
              <div
                style={{
                  padding: '12px 14px',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A' }}>
                  Notifications ({unreadNotificationsCount} unread)
                </span>
                {unreadNotificationsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllNotificationsRead()}
                    style={{
                      fontSize: '11px',
                      color: '#2563EB',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <CheckCheck size={13} />
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length > 0 ? (
                <div>
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={async () => {
                        if (!n.isRead) {
                          await markNotificationRead(n.id);
                        }
                        setNotifOpen(false);
                        router.push('/enquiries');
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: n.isRead ? '#FFFFFF' : '#FEFCE8',
                        display: 'block',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '12px',
                          fontWeight: n.isRead ? 600 : 700,
                          color: '#0F172A',
                          marginBottom: '2px',
                        }}
                      >
                        {!n.isRead && (
                          <span
                            style={{
                              display: 'inline-block',
                              width: '7px',
                              height: '7px',
                              borderRadius: '50%',
                              backgroundColor: '#2563EB',
                              marginRight: '6px',
                            }}
                          />
                        )}
                        {n.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.4 }}>
                        {n.message}
                      </div>
                      <div style={{ fontSize: '10px', color: '#94A3B8', marginTop: '4px' }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', fontSize: '12px', color: '#64748B' }}>
                  No notifications yet.
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={async () => {
            if (confirm('Reset all demo data in MongoDB back to default sample items?')) {
              setIsResetting(true);
              try {
                await resetToSampleData();
              } finally {
                setIsResetting(false);
              }
            }
          }}
          className="btn-outline"
          disabled={isResetting}
          title="Reset sample data in MongoDB"
        >
          <RotateCcw size={14} />
          <span>{isResetting ? 'Resetting...' : 'Reset Demo'}</span>
        </button>

        <Link href="/create" className="btn-primary">
          <Plus size={16} />
          <span>Sell Item</span>
        </Link>

        <Link href="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img
            src={
              currentUser.avatarUrl ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
            }
            alt="Profile"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '1px solid #ddd',
            }}
          />
        </Link>
      </div>
    </header>
  );
}
