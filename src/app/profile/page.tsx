'use client';

import React, { useState } from 'react';
import { useMarketplace } from '@/context/MarketplaceContext';
import ProductCard from '@/components/ProductCard';
import { User as UserIcon, Mail, Phone, School, Calendar, Check, Edit3 } from 'lucide-react';

export default function ProfilePage() {
  const { currentUser, updateCurrentUser, products } = useMarketplace();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [college, setCollege] = useState(currentUser.college);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);
  const [bio, setBio] = useState(currentUser.bio || '');

  // User's own listings
  const myListings = products.filter((p) => p.sellerId === currentUser.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name,
      college,
      email,
      phone,
      bio,
    });
    setIsEditing(false);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Profile</h1>
          <p className="page-subtitle">
            Your public campus profile seen by other students when viewing your listings.
          </p>
        </div>
        {!isEditing && (
          <button onClick={() => setIsEditing(true)} className="btn-outline">
            <Edit3 size={15} />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '28px', alignItems: 'start' }}>
        {/* Profile Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '10px',
            padding: '24px',
            textAlign: 'center',
          }}
        >
          <img
            src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
            alt={currentUser.name}
            style={{
              width: '90px',
              height: '90px',
              borderRadius: '50%',
              objectFit: 'cover',
              margin: '0 auto 14px',
              border: '3px solid #F0F9F2',
            }}
          />

          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>{currentUser.name}</h2>
          <p style={{ fontSize: '13px', color: '#737373', marginTop: '4px' }}>
            {currentUser.college}
          </p>

          <div
            style={{
              backgroundColor: '#F0F9F2',
              color: '#274c32',
              fontSize: '12px',
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: '20px',
              display: 'inline-block',
              marginTop: '10px',
            }}
          >
            ✓ Campus Verified Student
          </div>

          <div
            style={{
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid #eee',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '13px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555' }}>
              <Mail size={15} />
              <span>{currentUser.email}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555' }}>
              <Phone size={15} />
              <span>{currentUser.phone}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555' }}>
              <Calendar size={15} />
              <span>Joined {currentUser.joinedDate}</span>
            </div>
          </div>

          {currentUser.bio && (
            <p
              style={{
                marginTop: '16px',
                paddingTop: '12px',
                borderTop: '1px solid #eee',
                fontSize: '12px',
                color: '#666',
                fontStyle: 'italic',
                textAlign: 'left',
              }}
            >
              "{currentUser.bio}"
            </p>
          )}
        </div>

        {/* Right side: Either edit form or active listings */}
        <div>
          {isEditing ? (
            <div className="form-card" style={{ maxWidth: '100%' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
                Edit Profile Information
              </h3>
              <form onSubmit={handleSave}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">College / University</label>
                    <input
                      type="text"
                      className="form-input"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Campus Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Phone</label>
                    <input
                      type="text"
                      className="form-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Short Bio / Department</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="e.g. Mechanical Engineering '27 | Ready to swap lab gear"
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn-outline">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    <Check size={15} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 600 }}>Your Active Listings ({myListings.length})</h3>
              </div>

              {myListings.length > 0 ? (
                <div className="product-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                  {myListings.map((p) => (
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
                  You haven't listed any products yet.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
