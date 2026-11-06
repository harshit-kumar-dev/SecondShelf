'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Store,
  PlusCircle,
  Heart,
  Package,
  MessageSquare,
  LayoutDashboard,
  User as UserIcon,
  BookOpen,
} from 'lucide-react';
import { useMarketplace } from '@/context/MarketplaceContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { currentUser, favorites, enquiries, unreadNotificationsCount } = useMarketplace();

  const pendingEnquiriesCount = enquiries.filter(
    (e) => e.sellerId === currentUser.id && e.status === 'Pending'
  ).length;

  const enquiryBadge = pendingEnquiriesCount + unreadNotificationsCount;

  const navItems = [
    { label: 'Marketplace', href: '/', icon: Store },
    { label: 'Create Listing', href: '/create', icon: PlusCircle },
    { label: 'My Listings', href: '/my-listings', icon: Package },
    {
      label: 'Favorites',
      href: '/favorites',
      icon: Heart,
      badge: favorites.length > 0 ? favorites.length : undefined,
    },
    {
      label: 'Enquiries',
      href: '/enquiries',
      icon: MessageSquare,
      badge: enquiryBadge > 0 ? enquiryBadge : undefined,
    },
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', href: '/profile', icon: UserIcon },
  ];

  return (
    <aside className="sidebar">
      <Link href="/" className="brand-section">
        <div className="brand-icon-box">
          <BookOpen size={22} />
        </div>
        <div>
          <div className="brand-name">SecondShelf</div>
          <div className="brand-tagline">Student Marketplace</div>
        </div>
      </Link>

      <nav className="nav-links">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="nav-badge">{item.badge}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <Link href="/profile" className="sidebar-user">
          <img
            src={
              currentUser.avatarUrl ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
            }
            alt={currentUser.name}
            className="sidebar-avatar"
          />
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{currentUser.name}</span>
            <span className="sidebar-user-role">{currentUser.college}</span>
          </div>
        </Link>
      </div>
    </aside>
  );
}
