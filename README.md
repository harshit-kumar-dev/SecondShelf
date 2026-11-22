# SecondShelf 📚🎒

> **Student Second-Hand Marketplace** — Buy, sell, and exchange textbooks, electronics, drafting gear, and campus dorm essentials with fellow university peers in Indian Rupees (₹).

SecondShelf is a clean, minimal, student-centric marketplace built with **Next.js (App Router)** and **TypeScript**, styled using standard modular CSS without external CSS frameworks or bulky backend services. All data is managed persistently on the client using React Hooks and `localStorage`.

---

## 🌟 Key Features

### 1. 🛍️ Campus Marketplace (`/`)
- **Rich Sample Catalog**: Pre-populated with student essentials (Calculus textbooks, Casio scientific calculators, drafting boards, ergonomic chairs, USB-C hubs, stationery).
- **Instant Search**: Search through listing titles and descriptions in real time.
- **Multi-parameter Filtering**:
  - **Category**: Books, Electronics, Furniture, Stationery, Other.
  - **Condition**: New, Like New, Good, Fair.
  - **Price (₹)**: Free Items, Under ₹500, ₹500–₹1,000, Over ₹1,000.
- **Sorting**: Newest first, lowest price, and highest price.
- **Live Status Badges**: Immediately shows whether an item is `Available`, `Reserved`, or `Sold`.

### 2. 🔍 Product Details & Enquiries (`/product/[id]`)
- Comprehensive item view with image, category tags, condition, and price in Rupees (₹).
- **Verified Seller Information Card**: Direct links to view the seller's full campus profile and past listings.
- **Interactive Enquiries & Offers**: Buyers can send a message and propose custom offer prices directly through a modal.
- **Saved Favorites**: One-click bookmarking of items.
- **Share**: One-click copy link to clipboard for sharing with classmates.

### 3. ➕ Create New Listing (`/create`)
- Simple, validated student listing creation form.
- Input fields for title, description, price (₹), condition, and listing type (*For Sale*, *Free / Give Away*, *Exchange / Trade*).
- **Photo Presets & Custom URLs**: Choose from curated student photo presets or provide a custom image link with live preview.

### 4. 📦 My Listings Manager (`/my-listings`)
- View and manage your active listings.
- **Inline Editing**: Quickly update pricing and item titles on the fly.
- **Status Control**: Mark items as `Available`, `Reserved`, or `Sold`.
- **Visibility Toggle**: Temporarily deactivate items without deleting them.
- **Deletion**: Remove items with confirmation (automatically syncs with saved favorites).

### 5. ❤️ Saved Favorites (`/favorites`)
- Dedicated space to monitor saved listings and track their real-time availability status.

### 6. 📊 Dashboard (`/dashboard`)
- Real-time statistics counters for:
  - Active Listings
  - Reserved Items
  - Sold Items
  - Pending Buyer Offers
- **Actionable Offer Manager**: Accept or reject incoming buyer offers with one click.
- Quick preview of recent items.

### 7. 💬 Enquiries & Negotiations (`/enquiries`)
- **Received Enquiries**: Review buyer proposals and accept or decline offers.
- **Sent Enquiries**: Track the status of offers you've submitted to other campus sellers (*Pending*, *Accepted*, *Rejected*).

### 8. 👤 Student Profile & Public Seller Views (`/profile` & `/seller/[id]`)
- View and edit your campus student profile (Name, College, Email, Phone, Bio).
- Browse seller profile pages showing all items listed by a specific student.

---

## 🎨 UI & Design System

The application features a modern, clean academic aesthetic:
- **Primary / Sidebar**: Rich Classic Blue (`#1E3A8A`)
- **Accent**: Energetic Warm Yellow (`#EAB308` / `#FEFCE8`)
- **Typography & Canvas**: Crisp dark slate text (`#0F172A`) against clean white backgrounds
- **Status Indicators**: Green for Available, Amber for Reserved, Slate for Sold, and Coral for alerts
- **Layout**:
  - Sticky, full-height left navigation sidebar (remains fixed on screen as you scroll down)
  - Top search header with instant demo reset button
  - Responsive 3-column product grid adapting smoothly to tablets and mobile screens

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Turbopack)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict typing, beginner-friendly interfaces)
- **Styling**: Standard CSS (`globals.css`) — No Tailwind or CSS-in-JS overhead
- **State & Storage**: React Context + Hooks (`useState`, `useEffect`, `useMemo`) with `localStorage`
- **Icons**: [Lucide React](https://lucide.react.dev/)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js (v18.17 or later) installed on your machine.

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

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your web browser.

### Production Build
To test the production build and type check:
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
