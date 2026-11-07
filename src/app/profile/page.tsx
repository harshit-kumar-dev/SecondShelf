'use client';

import React, { useState } from 'react';
import { useMarketplace } from '@/context/MarketplaceContext';
import ProductCard from '@/components/ProductCard';
import {
  Mail,
  Phone,
  Calendar,
  Check,
  Edit3,
  MapPin,
  Clock,
} from 'lucide-react';
import type { PreferredContactMethod } from '@/types';

export default function ProfilePage() {
  const { currentUser, updateCurrentUser, products } = useMarketplace();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [college, setCollege] = useState(currentUser.college);
  const [department, setDepartment] = useState(currentUser.department || '');
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [preferredMethod, setPreferredMethod] = useState<PreferredContactMethod>(
    currentUser.contactPreferences?.preferredMethod ?? 'In-App Enquiry'
  );
  const [meetupSpot, setMeetupSpot] = useState(
    currentUser.contactPreferences?.meetupSpot ?? 'Main Library Entrance'
  );
  const [availableHours, setAvailableHours] = useState(
    currentUser.contactPreferences?.availableHours ?? 'Weekdays 10:00 AM - 6:00 PM'
  );
  const [showEmail, setShowEmail] = useState(
    currentUser.contactPreferences?.showEmail ?? true
  );
  const [showPhone, setShowPhone] = useState(
    currentUser.contactPreferences?.showPhone ?? false
  );
  const [isSaving, setIsSaving] = useState(false);

  const openEditMode = () => {
    setName(currentUser.name);
    setCollege(currentUser.college);
    setDepartment(currentUser.department || '');
    setEmail(currentUser.email);
    setPhone(currentUser.phone);
    setBio(currentUser.bio || '');
    setPreferredMethod(
      currentUser.contactPreferences?.preferredMethod ?? 'In-App Enquiry'
    );
    setMeetupSpot(
      currentUser.contactPreferences?.meetupSpot ?? 'Main Library Entrance'
    );
    setAvailableHours(
      currentUser.contactPreferences?.availableHours ?? 'Weekdays 10:00 AM - 6:00 PM'
    );
    setShowEmail(currentUser.contactPreferences?.showEmail ?? true);
    setShowPhone(currentUser.contactPreferences?.showPhone ?? false);
    setIsEditing(true);
  };

  const myActiveListings = products.filter(
    (p) => p.sellerId === currentUser.id && !p.isDeactivated && p.status === 'Available'
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateCurrentUser({
        name,
        college,
        department,
        email,
        phone,
        bio,
        contactPreferences: {
          preferredMethod,
          meetupSpot,
          availableHours,
          showEmail,
          showPhone,
        },
      });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Profile & Contact Preferences</h1>
          <p className="page-subtitle">
            Manage your campus profile and how other students should reach you for pickups and offers.
          </p>
        </div>
        {!isEditing && (
          <button onClick={openEditMode} className="btn-outline">
            <Edit3 size={15} />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '320px 1fr',
          gap: '28px',
          alignItems: 'start',
        }}
      >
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
            src={
              currentUser.avatarUrl ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
            }
            alt={currentUser.name}
            style={{
              width: '90px',
              height: '90px',
              borderRadius: '50%',
              objectFit: 'cover',
              margin: '0 auto 14px',
              border: '3px solid #FEF08A',
            }}
          />

          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>{currentUser.name}</h2>
          <p style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>
            {currentUser.college}
          </p>
          {currentUser.department && (
            <p style={{ fontSize: '12px', color: '#1E3A8A', marginTop: '2px', fontWeight: 500 }}>
              {currentUser.department}
            </p>
          )}

          <div
            style={{
              backgroundColor: '#EFF6FF',
              color: '#1E3A8A',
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

          {currentUser.contactPreferences && (
            <div
              style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: '#FEFCE8',
                border: '1px solid #FEF08A',
                borderRadius: '8px',
                textAlign: 'left',
                fontSize: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ fontWeight: 700, color: '#854D0E' }}>Contact Preferences</div>
              <div>
                <strong>Method:</strong> {currentUser.contactPreferences.preferredMethod}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={13} color="#1E3A8A" />
                <span>{currentUser.contactPreferences.meetupSpot}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={13} color="#1E3A8A" />
                <span>{currentUser.contactPreferences.availableHours}</span>
              </div>
            </div>
          )}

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
              &ldquo;{currentUser.bio}&rdquo;
            </p>
          )}
        </div>

        {/* Right side: Edit Form or Active Listings */}
        <div>
          {isEditing ? (
            <div className="form-card" style={{ maxWidth: '100%' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
                Edit Profile & Contact Preferences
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
                    <label className="form-label">Department / Year</label>
                    <input
                      type="text"
                      className="form-input"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Computer Science (Sophomore)"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Preferred Contact Method</label>
                    <select
                      className="form-select"
                      value={preferredMethod}
                      onChange={(e) =>
                        setPreferredMethod(e.target.value as PreferredContactMethod)
                      }
                    >
                      <option value="In-App Enquiry">In-App Enquiry</option>
                      <option value="Campus Email">Campus Email</option>
                      <option value="Phone / WhatsApp">Phone / WhatsApp</option>
                      <option value="Email & Phone">Email & Phone</option>
                    </select>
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

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Preferred Meetup Spot</label>
                    <input
                      type="text"
                      className="form-input"
                      value={meetupSpot}
                      onChange={(e) => setMeetupSpot(e.target.value)}
                      placeholder="e.g. Main Library Entrance"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Available Hours</label>
                    <input
                      type="text"
                      className="form-input"
                      value={availableHours}
                      onChange={(e) => setAvailableHours(e.target.value)}
                      placeholder="e.g. Weekdays 12 PM - 5 PM"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ display: 'flex', gap: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                    <input
                      type="checkbox"
                      checked={showEmail}
                      onChange={(e) => setShowEmail(e.target.checked)}
                    />
                    Show campus email on my listings
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                    <input
                      type="checkbox"
                      checked={showPhone}
                      onChange={(e) => setShowPhone(e.target.checked)}
                    />
                    Show phone number on my listings
                  </label>
                </div>

                <div className="form-group">
                  <label className="form-label">Short Bio</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="e.g. Mechanical Engineering '27 | Ready to swap lab gear"
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    justifyContent: 'flex-end',
                    marginTop: '16px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={isSaving}>
                    <Check size={15} />
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <h3 style={{ fontSize: '17px', fontWeight: 600 }}>
                  Your Active Listings ({myActiveListings.length})
                </h3>
              </div>

              {myActiveListings.length > 0 ? (
                <div className="product-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                  {myActiveListings.map((p) => (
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
                  You don&apos;t have any active available listings right now.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
