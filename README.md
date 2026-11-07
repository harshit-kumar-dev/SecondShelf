# SecondShelf 📚🎒

> **Student Second-Hand Marketplace** — Buy, sell, and exchange textbooks, electronics, drafting gear, and campus dorm essentials with fellow university peers in Indian Rupees (₹).

SecondShelf is a student-centric second-hand marketplace built with **Next.js (App Router)**, **Next.js API Route Handlers**, **MongoDB + Mongoose**, and **TypeScript**, styled with clean modular CSS (`globals.css`) and ready for **Vercel** deployment.

---

## 🌟 Key Features

### 1. 🛍️ Campus Marketplace (`/`)
- **Rich Sample Catalog**: Auto-seeded in MongoDB with student essentials (Calculus textbooks, Casio scientific calculators, drafting boards, ergonomic chairs, USB-C hubs, stationery).
- **Instant Search & Relevance Sorting**: Search across listing titles and descriptions with sorting by **Relevance**, **Newest First**, **Lowest Price**, and **Highest Price**.
- **Multi-parameter Filtering**:
  - **Availability**: Available, Reserved, Sold, or All Listings.
  - **Category**: Books, Electronics, Furniture, Stationery, Other.
  - **Condition**: New, Like New, Good, Fair.
  - **Listing Type**: For Sale, Free, Exchange.
  - **Price Range (₹)**: Preset tiers plus custom Min/Max ₹ inputs.
- **Live Status Badges**: Clearly displays `Available`, `Reserved`, `Sold`, or `Deactivated`.

### 2. 🔍 Product Details & Similar Listings (`/product/[id]`)
- Multi-photo gallery with thumbnail switcher, category/condition/type tags, and price in Rupees (₹).
- **Unavailable Item Handling**: Banners and disabled actions when an item is `Sold` or `Deactivated`.
- **Seller Information & Contact Preferences**: Displays seller details, preferred contact method, campus meetup spot, and available hours.
- **Listing History Timeline**: Tracks creation, edits, price updates, status changes, and enquiry events.
- **Similar Listings**: Recommends related active listings from MongoDB.
- **Interactive Enquiries & Offers**: Buyers can submit enquiries with optional custom offer prices.

### 3. ➕ Create New Listing (`/create`)
- Validated listing creation form supporting **multiple images** (custom URLs + student photo presets), category, condition, and listing type (*For Sale*, *Free / Give Away*, *Exchange / Trade*).

### 4. 📦 My Listings Manager (`/my-listings`)
- Full edit modal (title, description, price, category, condition, listing type, multiple images).
- **Status Control**: Mark items as `Available`, `Reserved`, or `Sold`.
- **Visibility Toggle**: Deactivate or reactivate listings without deleting them.
- **Listing History Viewer & Deletion**: Inspect audit history or delete listings (auto-syncing favorites).

### 5. ❤️ Saved Favorites (`/favorites`)
- Separates currently available saved items from unavailable/reserved/sold/deleted favorites, with one-click cleanup.

### 6. 📊 Dashboard (`/dashboard`)
- Real-time counters for Active, Reserved, and Sold listings plus Pending Buyer Offers.
- Quick Accept/Reject offer controls and status-filtered listing tabs.

### 7. 💬 Enquiries, Offers & Notifications (`/enquiries`)
- **Received & Sent Tabs**: Sellers can accept/reject offers with optional response notes and auto-reserve options; buyers see live status updates.
- **Enquiry History Timeline**: Full structured audit trail of every enquiry and response.
- **In-App Notifications**: Unread notification bell in the navbar and banner alerts notify buyers when a seller responds and notify sellers of new enquiries.

### 8. 👤 Student Profile & Public Seller Views (`/profile` & `/seller/[id]`)
- Edit your campus profile and **Contact Preferences** (preferred method, meetup spot, available hours, email/phone visibility).
- Public seller pages display active listings, reserved/sold history, and contact preferences.
- Built-in demo student switcher in the top navbar to test buyer/seller workflows without authentication.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router + API Route Handlers)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: Standard CSS (`globals.css`)
- **Icons**: [Lucide React](https://lucide.react.dev/)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.17 or later)
- A running MongoDB instance (local MongoDB or MongoDB Atlas)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/harshit-kumar-dev/SecondShelf.git
   cd SecondShelf
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env.local` and set your MongoDB connection string:
   ```bash
   MONGODB_URI=mongodb://127.0.0.1:27017/secondshelf
   ```
   > Never commit `.env.local` or real database credentials to GitHub.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser. Sample data is seeded automatically on first load.

### Production Build & Vercel Deployment
1. Set `MONGODB_URI` in your Vercel project Environment Variables.
2. Run locally to verify production build:
   ```bash
   npm run build
   npm run start
   ```

---

## 📁 Project Structure

```
SecondShelf/
├── public/                 # Static assets & SVG icons
├── src/
│   ├── app/                # Next.js App Router pages
│   │   ├── create/         # Create listing page
│   │   ├── dashboard/      # Seller dashboard with offer metrics
│   │   ├── enquiries/      # Buyer/seller enquiry management
│   │   ├── favorites/      # Saved items page
│   │   ├── my-listings/    # Manage, edit, and status controls
│   │   ├── product/[id]/   # Product detail & offer modal
│   │   ├── profile/        # Current user profile
│   │   ├── seller/[id]/    # Public seller profile
│   │   ├── globals.css     # Design system & CSS styles
│   │   ├── layout.tsx      # App shell with sticky sidebar & navbar
│   │   └── page.tsx        # Marketplace search, filters & grid
│   ├── components/         # Reusable UI components
│   │   ├── EnquiryModal.tsx
│   │   ├── ProductCard.tsx
│   │   ├── Sidebar.tsx
│   │   └── TopNavbar.tsx
│   ├── context/            # React Context & LocalStorage sync
│   │   └── MarketplaceContext.tsx
│   ├── data/               # Sample student catalog data
│   │   └── sampleData.ts
│   └── types/              # TypeScript interfaces (Product, User, Enquiry)
│       └── index.ts
├── package.json
└── tsconfig.json
```

---

## 💡 Notes
- **Persistence**: All listings, favorites, profile changes, and enquiries are stored in `localStorage`.
- **Reset Demo Data**: If you want to reset everything back to the initial sample dataset, simply click the **Reset Demo** button in the top navbar.
