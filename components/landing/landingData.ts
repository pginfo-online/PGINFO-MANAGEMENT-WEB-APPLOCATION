export type PropertySegmentId = "pg" | "coliving" | "flats" | "studio";

export interface PropertySegment {
  id: PropertySegmentId;
  label: string;
  headlineWord: string;
  summary: string;
  highlightBadge: string;
}

export const PROPERTY_SEGMENTS: PropertySegment[] = [
  {
    id: "pg",
    label: "Hostel / PG",
    headlineWord: "PGs & Hostels",
    summary:
      "Track bed-by-bed occupancy, automate monthly rent & AutoPay reminders on WhatsApp, and manage wardens across every branch.",
    highlightBadge: "Bed-level vacancy & meal menu ready",
  },
  {
    id: "coliving",
    label: "Co-Living",
    headlineWord: "Co-Living Spaces",
    summary:
      "Convert leads to confirmed bookings faster, collect digital KYC & agreements, and monitor real-time Cashfree bank settlements.",
    highlightBadge: "Multi-property P&L & team roles",
  },
  {
    id: "flats",
    label: "Rental Flats",
    headlineWord: "Rental Flats",
    summary:
      "Split electricity sub-meter charges, send one-tap UPI payment links, and keep every tenant ledger and receipt crystal clear.",
    highlightBadge: "Automated dues & instant receipts",
  },
  {
    id: "studio",
    label: "Studio & Rooms",
    headlineWord: "Studios & RKs",
    summary:
      "Centralize bookings, dues packages, maintenance complaints, and CSV exports from one clean web & mobile workspace.",
    highlightBadge: "Zero spreadsheet chaos",
  },
];

export const TRUST_STATS = [
  {
    value: 20000,
    suffix: "+",
    label: "Landlords & Operators",
    sublabel: "Managing properties daily",
  },
  {
    value: 50000,
    suffix: "+",
    label: "Properties & Units",
    sublabel: "PGs, hostels & co-living",
  },
  {
    value: 99.4,
    decimals: 1,
    suffix: "%",
    label: "On-Time Rent",
    sublabel: "With AutoPay & reminders",
  },
  {
    value: 4.8,
    decimals: 1,
    suffix: "/5",
    label: "Owner Rating",
    sublabel: "Built for Indian operators",
  },
];

export const OPERATOR_NAMES = [
  "Sakhi Properties",
  "StayPrime Executive PGs",
  "Campus Nest Hostels",
  "Metro Co-Living",
  "Shree Krishna PG",
  "Elite Paying Guest",
  "Urban Haven Stays",
  "Sapphire Residency",
];

export const PAIN_POINTS = [
  {
    numeral: "१",
    title: "RENT COMES LATE",
    description:
      "Tenants send random UPI screenshots across WhatsApp, and you spend hours matching bank statements by hand.",
    illustration: "rent" as const,
  },
  {
    numeral: "२",
    title: "YOU DON'T KNOW WHICH BED IS FREE",
    description:
      "Rooms get double-booked, notice-period exits slip through the cracks, and empty beds silently lose revenue.",
    illustration: "beds" as const,
  },
  {
    numeral: "३",
    title: "COMPLAINTS GET LOST ON WHATSAPP",
    description:
      "Geyser, Wi-Fi, and plumbing requests get buried under group messages while tenants feel ignored.",
    illustration: "complaints" as const,
  },
  {
    numeral: "४",
    title: "EVERYTHING IS IN A WARDEN'S NOTEBOOK",
    description:
      "Cash receipts, electricity meter readings, and check-ins stay trapped in registers you cannot check remotely.",
    illustration: "notebook" as const,
  },
];

export const LEDGER_FEATURES = [
  {
    numeral: "१",
    title: "RENT, DUES & AUTOPAY",
    description:
      "Schedule recurring dues, send bulk WhatsApp reminders, activate Cashfree AutoPay mandates, and issue instant digital receipts.",
    tag: "Money & Collections",
  },
  {
    numeral: "२",
    title: "TENANTS, LEADS & BOOKINGS",
    description:
      "Onboard tenants in under 60 seconds with bed assignment, KYC status tracking, rental agreements, and lead conversion.",
    tag: "People & Pipeline",
  },
  {
    numeral: "३",
    title: "ROOMS & LIVE BED MATRIX",
    description:
      "See occupied, vacant, and notice-period beds across every floor and property on a single visual availability map.",
    tag: "Bed Inventory",
  },
  {
    numeral: "४",
    title: "COMPLAINTS & STAFF ROLES",
    description:
      "Log resident issues, assign them to wardens or technicians, and track Open → In Progress → Resolved statuses live.",
    tag: "Operations",
  },
  {
    numeral: "५",
    title: "ELECTRICITY METERS & FOOD MENU",
    description:
      "Capture room meter readings, automatically compute charges, and publish daily breakfast, lunch, and dinner menus.",
    tag: "Utilities & Mess",
  },
  {
    numeral: "६",
    title: "BANK SETTLEMENTS & REPORTS",
    description:
      "Track Cashfree bank payouts, record property expenses, view P&L analytics, and export clean CSV reports anytime.",
    tag: "P&L & Exports",
  },
];

export interface AppScreenShowcaseItem {
  id: string;
  label: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  highlight: string;
}

export const APP_SCREENS: AppScreenShowcaseItem[] = [
  {
    id: "home",
    label: "Home Overview",
    title: "COMMAND CENTER",
    caption:
      "Today's collections, smart quick actions, and live property insights in a single glance.",
    src: "/assets/home.jpeg",
    alt: "PgInfo Home dashboard showing today's collection, smart tools, and platform services",
    highlight: "20K+ Landlords · 50K+ Properties",
  },
  {
    id: "money",
    label: "Rent & Collections",
    title: "RENT & COLLECTIONS",
    caption:
      "Filter Confirmed, Pending, and Disputed payments, track monthly totals, and open receipts in one tap.",
    src: "/assets/money.jpeg",
    alt: "PgInfo Money collections screen with Confirmed, Pending, Disputed tabs and instant receipts",
    highlight: "Real-time ledger & digital receipts",
  },
  {
    id: "people",
    label: "Tenants & Dues",
    title: "TENANTS & LEADS",
    caption:
      "Every tenant's room, bed, rent, pending dues, AutoPay status, and 1-tap call or WhatsApp button.",
    src: "/assets/people.jpeg",
    alt: "PgInfo People screen listing tenants, room and bed numbers, rent, dues, and AutoPay status",
    highlight: "Tenants, Teams & Leads in one view",
  },
  {
    id: "settlements",
    label: "Bank Settlements",
    title: "BANK SETTLEMENTS",
    caption:
      "Monitor Cashfree payouts settled straight to your bank account with full breakdown per transaction.",
    src: "/assets/settlements.jpeg",
    alt: "PgInfo Cashfree collections and bank settlements screen",
    highlight: "Transparent payout breakdown",
  },
  {
    id: "actions",
    label: "Bulk Actions",
    title: "BULK WORKFLOWS",
    caption:
      "Send bulk WhatsApp & AutoPay reminders, download tenant reports, or manage moves in seconds.",
    src: "/assets/all.jpeg",
    alt: "PgInfo More Actions sheet with bulk AutoPay reminders, WhatsApp reminders, and tenant reports",
    highlight: "Save 4+ hours every week",
  },
];

export const WORKFLOW_STEPS = [
  {
    numeral: "१",
    step: "STEP 01",
    title: "ADD YOUR PROPERTY & BEDS",
    description:
      "Create your PG or hostel, set up floors, rooms, and bed sharing capacities in just a few minutes.",
  },
  {
    numeral: "२",
    step: "STEP 02",
    title: "ONBOARD TENANTS & DUES",
    description:
      "Add tenants with rent packages, security deposits, and opening balances—no messy paper files.",
  },
  {
    numeral: "३",
    step: "STEP 03",
    title: "TURN ON AUTOPAY & REMINDERS",
    description:
      "Activate Cashfree AutoPay mandates and send automated WhatsApp rent reminders with zero follow-up stress.",
  },
  {
    numeral: "४",
    step: "STEP 04",
    title: "TRACK EVERYTHING LIVE",
    description:
      "Monitor collections, vacant beds, staff complaints, and CSV reports from anywhere—phone or desktop.",
  },
];

export const INTERACTIVE_CAPABILITIES = [
  {
    id: "autopay",
    badge: "Collections",
    title: "100% Automated Rent & Cashfree AutoPay",
    subtitle: "Never chase rent screenshots again",
    points: [
      "Send recurring AutoPay invitations & instant payment links",
      "Track Confirmed, Pending & Disputed transactions live",
      "View transparent Cashfree bank settlement breakdowns",
      "Generate downloadable receipts for every resident payment",
    ],
    screenId: "settlements",
  },
  {
    id: "tenants",
    badge: "CRM & Onboarding",
    title: "Fast Lead-to-Tenant Conversion",
    subtitle: "Fill vacant beds faster with structured follow-ups",
    points: [
      "Manage Leads, Bookings, Active Tenants & Past Residents",
      "Check Rent, Due balance & AutoPay status per tenant card",
      "Add new dues or record cash/UPI payments in two taps",
      "Assign property team roles (Admin, Manager, Staff, Viewer)",
    ],
    screenId: "people",
  },
  {
    id: "operations",
    badge: "Property Ops",
    title: "Live Bed Matrix, Meters & Complaints",
    subtitle: "Zero double-bookings, complete operational visibility",
    points: [
      "Real-time Vacant vs Occupied bed breakdown per property",
      "Record electricity meter readings & split utility dues",
      "Track complaints from Open to Resolved with staff updates",
      "Publish weekly breakfast, lunch & dinner food menus",
    ],
    screenId: "home",
  },
  {
    id: "bulk",
    badge: "Scale & Reports",
    title: "Bulk WhatsApp Reminders & CSV Exports",
    subtitle: "Built for multi-branch PG & hostel operators",
    points: [
      "Send bulk WhatsApp & AutoPay reminders across a property",
      "Export Dues, Collections, Expenses & Resident CSVs",
      "Switch between Live, Last Month, and Financial Year views",
      "Manage multiple properties from a single PgInfo login",
    ],
    screenId: "actions",
  },
];

export const COMPARISON_ROWS = [
  {
    oldWay: "Chasing tenants on phone & WhatsApp for rent",
    newWay: "Automated WhatsApp reminders & Cashfree AutoPay mandates",
  },
  {
    oldWay: "Guessing which room or bed is vacant today",
    newWay: "Live bed-level availability map across every floor & branch",
  },
  {
    oldWay: "Paper ID folders and lost physical agreements",
    newWay: "Digital tenant profiles, KYC tracking & agreement status",
  },
  {
    oldWay: "Maintenance complaints buried in group chats",
    newWay: "Structured ticket tracking from Open → In Progress → Resolved",
  },
  {
    oldWay: "Manual Excel totals for monthly profit & expenses",
    newWay: "Real-time collections, expenses, bank settlements & CSV reports",
  },
  {
    oldWay: "Separate registers for every building or warden",
    newWay: "Multi-property workspace with role-based staff permissions",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Our wardens used to make mistakes in cash entries and meter bills. With PgInfo, every rupee collected and every due is transparent on one dashboard.",
    name: "Amit Sharma",
    role: "Co-Founder, Sadan Executive PGs",
    initials: "AS",
    variant: "cream" as const,
  },
  {
    quote:
      "The tenant directory and instant AutoPay links cut our monthly rent follow-up time from 5 days to under an hour.",
    name: "Priya Deshmukh",
    role: "Managing Director, Campus Stay",
    initials: "PD",
    variant: "gold" as const,
  },
  {
    quote:
      "Managing 15 properties used to need 3 accountants. PgInfo keeps collections, Cashfree bank settlements, and CSV exports organized automatically.",
    name: "Deepak Verma",
    role: "Founder, Elite Paying Guest",
    initials: "DV",
    variant: "cream" as const,
  },
  {
    quote:
      "Ab sab ek jagah manage ho jata hai, aur daily follow-ups ka stress bilkul khatam ho gaya. Every payment comes on time.",
    name: "Ramesh Patel",
    role: "Founder, Shree Krishna PG",
    initials: "RP",
    variant: "plum" as const,
  },
  {
    quote:
      "The live bed availability map alone is worth it. We know immediately when a bed opens up so our team can convert leads faster.",
    name: "Vikramjit Singh",
    role: "Owner, Metro Hostels",
    initials: "VS",
    variant: "cream" as const,
  },
  {
    quote:
      "Complaints no longer get lost on WhatsApp. Tenants raise issues and our property staff resolves them with full accountability.",
    name: "Karthik Sundaram",
    role: "Owner, Sapphire Residency",
    initials: "KS",
    variant: "cream" as const,
  },
];

export const FAQ_ITEMS = [
  {
    numeral: "१",
    question: "What is PgInfo and who is it built for?",
    answer:
      "PgInfo is an all-in-one property management platform built specifically for PG owners, hostel operators, co-living brands, and rental flat managers in India. You can manage rent, AutoPay, bed inventory, tenant KYC, complaints, meters, food menus, and reports from web or mobile.",
  },
  {
    numeral: "२",
    question: "How does PgInfo help me collect rent on time?",
    answer:
      "PgInfo lets you set recurring rent dues packages, send bulk WhatsApp payment reminders, and activate Cashfree AutoPay mandates for tenants. Every UPI, Cash, or online payment updates your ledger with instant receipts and bank settlement tracking.",
  },
  {
    numeral: "३",
    question: "Can I manage multiple PGs or branches from one account?",
    answer:
      "Yes! PgInfo is built for both single-property owners and multi-branch operators. You can switch between 'All Properties' or any individual building in one click, and view unified collections, occupancy, and analytics.",
  },
  {
    numeral: "४",
    question: "Can my warden or manager use PgInfo without seeing all financial accounts?",
    answer:
      "Yes. PgInfo supports role-based organization access (Owner, Admin, Manager, Staff, Viewer), so wardens and staff can manage rooms, beds, and complaints while you control sensitive financial settings.",
  },
  {
    numeral: "५",
    question: "How quickly can I move from Excel or paper registers to PgInfo?",
    answer:
      "You can create a workspace in under 2 minutes using mobile OTP login, add your property and rooms, and start onboarding tenants right away. Our onboarding team can also help you migrate your existing tenant sheet during a free demo.",
  },
  {
    numeral: "६",
    question: "Does PgInfo work on both desktop browsers and mobile phones?",
    answer:
      "Yes. PgInfo has a responsive web management dashboard accessible right from the Login button at the top-right corner, alongside a mobile-friendly experience for owners and property managers on the go.",
  },
];

export const INDIA_CITIES = [
  "Bengaluru",
  "Hyderabad",
  "Pune",
  "Delhi NCR",
  "Mumbai",
  "Chennai",
  "Kota",
  "Noida",
  "Gurugram",
  "Jaipur",
  "Ahmedabad",
  "Kolkata",
  "Indore",
  "Chandigarh",
  "Lucknow",
  "Bhopal",
  "Nagpur",
  "Coimbatore",
  "Bhubaneswar",
  "Vadodara",
  "Surat",
  "Patna",
  "Dehradun",
  "Visakhapatnam",
];
