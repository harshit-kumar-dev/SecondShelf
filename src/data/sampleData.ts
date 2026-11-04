import { User, Product, Enquiry, AppNotification } from '@/types';

export const SAMPLE_USERS: User[] = [
  {
    id: 'usr_me_101',
    name: 'Alex Johnson',
    email: 'alex.j@campus.edu',
    college: 'St. Xavier Engineering College',
    department: 'Computer Science (Sophomore)',
    phone: '+91 98765 43210',
    joinedDate: 'Sept 2024',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    bio: 'CS Sophomore | Tech enthusiast | Looking to exchange and pass on course essentials!',
    contactPreferences: {
      preferredMethod: 'In-App Enquiry',
      meetupSpot: 'Main Library Entrance',
      availableHours: 'Weekdays 12:00 PM - 5:00 PM',
      showEmail: true,
      showPhone: false,
    },
    favorites: ['prod_1', 'prod_7'],
  },
  {
    id: 'usr_sarah_02',
    name: 'Sarah Miller',
    email: 'sarah.m@campus.edu',
    college: 'St. Xavier Engineering College',
    department: 'Mechanical Engineering (Junior)',
    phone: '+91 98111 22334',
    joinedDate: 'Aug 2023',
    avatarUrl:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    bio: 'Passing on semester textbooks and hostel furniture before summer internship.',
    contactPreferences: {
      preferredMethod: 'Email & Phone',
      meetupSpot: 'Student Union Cafeteria',
      availableHours: 'Mon-Fri 4:00 PM - 7:00 PM',
      showEmail: true,
      showPhone: true,
    },
    favorites: ['prod_2'],
  },
  {
    id: 'usr_david_03',
    name: 'David Chen',
    email: 'david.c@campus.edu',
    college: 'St. Xavier Engineering College',
    department: 'Civil & Architecture (Senior)',
    phone: '+91 97654 11223',
    joinedDate: 'Aug 2022',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    bio: 'Graduating soon — clearing out drafting tools, desk accessories, and adapters.',
    contactPreferences: {
      preferredMethod: 'Campus Email',
      meetupSpot: 'Engineering Block B Atrium',
      availableHours: 'Weekdays 10:00 AM - 3:00 PM',
      showEmail: true,
      showPhone: false,
    },
    favorites: ['prod_5'],
  },
];

export const CURRENT_USER: User = SAMPLE_USERS[0];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    title: 'Calculus: Early Transcendentals (8th Ed)',
    description:
      'Stewart Calculus textbook in great condition. Minimal highlighting in chapters 2 and 3. Perfect for MAT101 and first-year engineering math.',
    price: 450,
    category: 'Books',
    condition: 'Good',
    listingType: 'For Sale',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_sarah_02',
    sellerName: 'Sarah Miller',
    createdAt: '2026-11-18T10:30:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹450 (For Sale)',
        timestamp: '2026-11-18T10:30:00Z',
      },
    ],
  },
  {
    id: 'prod_2',
    title: 'Casio fx-991EX ClassWiz Scientific Calculator',
    description:
      'ClassWiz series scientific calculator. Battery recently replaced, comes with original hard protective slide-on case. Allowed in all university exams.',
    price: 850,
    category: 'Electronics',
    condition: 'Like New',
    listingType: 'For Sale',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_me_101',
    sellerName: 'Alex Johnson',
    createdAt: '2026-11-19T14:15:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹850 (For Sale)',
        timestamp: '2026-11-19T14:15:00Z',
      },
    ],
  },
  {
    id: 'prod_3',
    title: 'Ergonomic Mesh Study Chair',
    description:
      'Adjustable height and lumbar support. Used for one semester in campus dorm, moving home next month. Pickup from Hostel Block 3.',
    price: 1800,
    category: 'Furniture',
    condition: 'Good',
    listingType: 'For Sale',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1580481077195-c3a821a58875?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1580481077195-c3a821a58875?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_sarah_02',
    sellerName: 'Sarah Miller',
    createdAt: '2026-11-20T09:00:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹1800 (For Sale)',
        timestamp: '2026-11-20T09:00:00Z',
      },
    ],
  },
  {
    id: 'prod_4',
    title: 'Logitech Wireless Multi-Device Keyboard',
    description:
      'Compact Bluetooth keyboard in off-white. Connects up to 3 devices simultaneously with easy switch keys. Ideal for tablet + laptop study setups.',
    price: 1200,
    category: 'Electronics',
    condition: 'Like New',
    listingType: 'For Sale',
    status: 'Reserved',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_sarah_02',
    sellerName: 'Sarah Miller',
    createdAt: '2026-11-15T16:45:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹1200 (For Sale)',
        timestamp: '2026-11-15T16:45:00Z',
      },
      {
        action: 'Status Updated',
        details: 'Marked as Reserved after buyer meetup confirmation',
        timestamp: '2026-11-20T18:00:00Z',
      },
    ],
  },
  {
    id: 'prod_5',
    title: 'Intro to Algorithms (CLRS 3rd Edition)',
    description:
      'Essential computer science algorithms reference textbook. Spine in mint condition, clean pages with zero pen marks. Open to trade for DBMS textbook too.',
    price: 650,
    category: 'Books',
    condition: 'Like New',
    listingType: 'Exchange',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_me_101',
    sellerName: 'Alex Johnson',
    createdAt: '2026-11-21T11:20:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹650 (Exchange)',
        timestamp: '2026-11-21T11:20:00Z',
      },
    ],
  },
  {
    id: 'prod_6',
    title: 'Wooden Drafting Board with T-Square',
    description:
      'Standard A2 size drawing board with adjustable tilt stand. Ideal for engineering graphics and civil labs. Free for juniors!',
    price: 0,
    category: 'Stationery',
    condition: 'Fair',
    listingType: 'Free',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_david_03',
    sellerName: 'David Chen',
    createdAt: '2026-11-16T12:00:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published as Free item',
        timestamp: '2026-11-16T12:00:00Z',
      },
    ],
  },
  {
    id: 'prod_7',
    title: 'USB-C 7-in-1 Aluminum Hub / Dongle',
    description:
      'HDMI 4K, 3x USB 3.0, SD & MicroSD card readers, and 100W PD pass-through charging. Works great with MacBooks and Windows ultrabooks.',
    price: 750,
    category: 'Electronics',
    condition: 'New',
    listingType: 'For Sale',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1625948515291-696130d4655d?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1625948515291-696130d4655d?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_david_03',
    sellerName: 'David Chen',
    createdAt: '2026-11-17T18:10:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹750 (For Sale)',
        timestamp: '2026-11-17T18:10:00Z',
      },
    ],
  },
  {
    id: 'prod_8',
    title: 'Dorm Room Desk Lamp with Wireless Charging',
    description:
      'LED desk lamp with 3 color temperatures, dimming control, and built-in 10W wireless charging pad.',
    price: 500,
    category: 'Furniture',
    condition: 'Good',
    listingType: 'For Sale',
    status: 'Sold',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_david_03',
    sellerName: 'David Chen',
    createdAt: '2026-11-14T08:30:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹500 (For Sale)',
        timestamp: '2026-11-14T08:30:00Z',
      },
      {
        action: 'Status Updated',
        details: 'Marked as Sold',
        timestamp: '2026-11-19T11:00:00Z',
      },
    ],
  },
  {
    id: 'prod_9',
    title: 'Pack of 5 Gel Pens & Spiral Notebooks Set',
    description:
      'Unopened set of 0.5mm black gel ink pens with two grid-ruled B5 notebooks. Extra stationery pack from semester orientation.',
    price: 150,
    category: 'Stationery',
    condition: 'New',
    listingType: 'For Sale',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_me_101',
    sellerName: 'Alex Johnson',
    createdAt: '2026-11-22T08:00:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹150 (For Sale)',
        timestamp: '2026-11-22T08:00:00Z',
      },
    ],
  },
  {
    id: 'prod_10',
    title: 'Data Structures & Algorithms Notes + Solved Papers',
    description:
      'Spiral-bound handwritten CS202 lecture notes and last 4 years solved question papers. Very useful for mid-sem prep.',
    price: 220,
    category: 'Books',
    condition: 'Good',
    listingType: 'For Sale',
    status: 'Available',
    images: [
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80',
    ],
    imageUrl:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80',
    sellerId: 'usr_david_03',
    sellerName: 'David Chen',
    createdAt: '2026-11-23T09:30:00Z',
    isDeactivated: false,
    history: [
      {
        action: 'Created',
        details: 'Listing published for ₹220 (For Sale)',
        timestamp: '2026-11-23T09:30:00Z',
      },
    ],
  },
];

export const INITIAL_ENQUIRIES: Enquiry[] = [
  {
    id: 'enq_1',
    productId: 'prod_2',
    productTitle: 'Casio fx-991EX ClassWiz Scientific Calculator',
    productPrice: 850,
    buyerId: 'usr_sarah_02',
    buyerName: 'Sarah Miller',
    buyerEmail: 'sarah.m@campus.edu',
    sellerId: 'usr_me_101',
    sellerName: 'Alex Johnson',
    message:
      'Hi Alex! Can you meet up near the campus library tomorrow afternoon? Would love to buy this.',
    offerPrice: 800,
    status: 'Pending',
    createdAt: '2026-11-21T15:00:00Z',
    history: [
      {
        status: 'Pending',
        note: 'Enquiry submitted with offer ₹800',
        actorName: 'Sarah Miller',
        timestamp: '2026-11-21T15:00:00Z',
      },
    ],
  },
  {
    id: 'enq_2',
    productId: 'prod_5',
    productTitle: 'Intro to Algorithms (CLRS 3rd Edition)',
    productPrice: 650,
    buyerId: 'usr_david_03',
    buyerName: 'David Chen',
    buyerEmail: 'david.c@campus.edu',
    sellerId: 'usr_me_101',
    sellerName: 'Alex Johnson',
    message: 'Hello! Is this the version required for Prof. Robert’s CS202 class?',
    offerPrice: 600,
    status: 'Accepted',
    sellerResponse: 'Yes! Happy to pass it on for ₹600 at the Main Library entrance.',
    createdAt: '2026-11-21T17:30:00Z',
    history: [
      {
        status: 'Pending',
        note: 'Enquiry submitted with offer ₹600',
        actorName: 'David Chen',
        timestamp: '2026-11-21T17:30:00Z',
      },
      {
        status: 'Accepted',
        note: 'Yes! Happy to pass it on for ₹600 at the Main Library entrance.',
        actorName: 'Alex Johnson',
        timestamp: '2026-11-21T19:00:00Z',
      },
    ],
  },
  {
    id: 'enq_3',
    productId: 'prod_1',
    productTitle: 'Calculus: Early Transcendentals (8th Ed)',
    productPrice: 450,
    buyerId: 'usr_me_101',
    buyerName: 'Alex Johnson',
    buyerEmail: 'alex.j@campus.edu',
    sellerId: 'usr_sarah_02',
    sellerName: 'Sarah Miller',
    message: 'Hi Sarah, are the solutions manual pages included with this?',
    offerPrice: 400,
    status: 'Pending',
    createdAt: '2026-11-22T09:15:00Z',
    history: [
      {
        status: 'Pending',
        note: 'Enquiry submitted with offer ₹400',
        actorName: 'Alex Johnson',
        timestamp: '2026-11-22T09:15:00Z',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    userId: 'usr_me_101',
    type: 'ENQUIRY_RECEIVED',
    title: 'New offer on Casio fx-991EX ClassWiz Scientific Calculator',
    message: 'Sarah Miller offered ₹800 and asked to meet near the campus library.',
    enquiryId: 'enq_1',
    productId: 'prod_2',
    isRead: false,
    createdAt: '2026-11-21T15:00:00Z',
  },
  {
    id: 'notif_2',
    userId: 'usr_david_03',
    type: 'ENQUIRY_ACCEPTED',
    title: 'Your offer on Intro to Algorithms (CLRS 3rd Edition) was accepted!',
    message: 'Alex Johnson accepted your ₹600 offer.',
    enquiryId: 'enq_2',
    productId: 'prod_5',
    isRead: false,
    createdAt: '2026-11-21T19:00:00Z',
  },
];
