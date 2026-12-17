export const INDIAN_STATES = [
  'Maharashtra', 'Karnataka', 'Delhi NCR', 'Tamil Nadu', 'Telangana',
  'Gujarat', 'West Bengal', 'Rajasthan', 'Uttar Pradesh', 'Kerala',
  'Punjab', 'Haryana', 'Madhya Pradesh', 'Bihar', 'Odisha', 'Other'
];

export const INTEREST_OPTIONS = [
  'Food & Beverage / Cloud Kitchen',
  'D2C & E-Commerce',
  'B2B SaaS & Tech Services',
  'EdTech & Skill Training',
  'Health, Fitness & Wellness',
  'Sustainable & Green Products',
  'Retail & Franchising',
  'Logistics & Hyperlocal Delivery',
  'AgriTech & Food Processing',
  'Home Services & Maintenance'
];

export const SKILL_OPTIONS = [
  'Sales & Business Development',
  'Digital Marketing & Social Media',
  'Software / Web Development',
  'Operations & Supply Chain',
  'Finance & Accounting',
  'Culinary / Hospitality',
  'Design & Branding',
  'Teaching / Mentoring',
  'Customer Support & Community'
];

export const BUSINESS_CATEGORIES = [
  'Asset-Light / Service Business',
  'Cloud Kitchen / QSR',
  'D2C Brand / E-Commerce',
  'Tech / Micro-SaaS',
  'Franchise / Retail Outlet',
  'B2B Agency / Consulting'
];

export const CURATED_OPPORTUNITIES = [
  {
    id: 'opp-1',
    title: 'Specialty Millet & Healthy Snacks D2C Brand',
    category: 'D2C Brand / E-Commerce',
    minBudget: 300000,
    maxBudget: 800000,
    estimatedMonthlyRevenue: '₹1.8L – ₹4.2L (Illustrative)',
    estimatedMargin: '32% – 40%',
    breakEvenMonths: '7 – 10 months',
    cityTierSuitability: 'Tier 1 & Tier 2 Cities',
    summary: 'Source regional millets (Ragi, Jowar, Bajra) and launch clean-label baked snacks via ONDC, Amazon, and Instagram.',
    tags: ['D2C & E-Commerce', 'AgriTech & Food Processing', 'Health, Fitness & Wellness'],
    skillsRequired: ['Digital Marketing & Social Media', 'Operations & Supply Chain', 'Design & Branding'],
    compliances: ['FSSAI Basic/State License', 'GST Registration', 'Udyam MSME Registration', 'Trademark Filing'],
    capexBreakdown: [
      { item: 'Initial Inventory & Packaging', amount: 180000 },
      { item: 'FSSAI & Brand Registration', amount: 35000 },
      { item: 'Shopify / ONDC Storefront', amount: 45000 },
      { item: 'Performance Marketing Launch', amount: 140000 }
    ]
  },
  {
    id: 'opp-2',
    title: 'Regional Cloud Kitchen (Biryani / Thali Bowls)',
    category: 'Cloud Kitchen / QSR',
    minBudget: 400000,
    maxBudget: 1200000,
    estimatedMonthlyRevenue: '₹2.5L – ₹6.0L (Illustrative)',
    estimatedMargin: '22% – 30%',
    breakEvenMonths: '8 – 12 months',
    cityTierSuitability: 'Metro & Tier 1 IT Hubs',
    summary: 'Delivery-first kitchen operating out of a 350 sq. ft. commercial space targeting office lunch subscriptions and Swiggy/Zomato dinner demand.',
    tags: ['Food & Beverage / Cloud Kitchen', 'Logistics & Hyperlocal Delivery'],
    skillsRequired: ['Culinary / Hospitality', 'Operations & Supply Chain', 'Finance & Accounting'],
    compliances: ['FSSAI State License', 'GST Registration', 'Fire NOC & Local Trade License', 'Shop & Establishment Act'],
    capexBreakdown: [
      { item: 'Commercial Kitchen Equipment', amount: 320000 },
      { item: 'Rent Deposit & Civil Fit-out', amount: 220000 },
      { item: 'Licenses & POS Integration', amount: 50000 },
      { item: 'Initial Raw Material & Packaging', amount: 110000 }
    ]
  },
  {
    id: 'opp-3',
    title: 'AI Automation & WhatsApp Commerce Agency for SMEs',
    category: 'B2B Agency / Consulting',
    minBudget: 75000,
    maxBudget: 250000,
    estimatedMonthlyRevenue: '₹1.5L – ₹3.5L (Illustrative)',
    estimatedMargin: '55% – 70%',
    breakEvenMonths: '2 – 4 months',
    cityTierSuitability: 'Pan-India (Remote / Hybrid)',
    summary: 'Help Indian clinics, real estate brokers, and retail stores automate lead follow-ups and catalog orders using WhatsApp Business API.',
    tags: ['B2B SaaS & Tech Services', 'Tech / Micro-SaaS'],
    skillsRequired: ['Software / Web Development', 'Sales & Business Development', 'Digital Marketing & Social Media'],
    compliances: ['Udyam MSME Registration', 'GST Registration (upon threshold)', 'Current Bank Account'],
    capexBreakdown: [
      { item: 'Laptops & Workstation Setup', amount: 90000 },
      { item: 'SaaS & WhatsApp API Partner Credits', amount: 30000 },
      { item: 'Website & Case Study Collateral', amount: 25000 },
      { item: 'Outreach & Working Capital', amount: 55000 }
    ]
  },
  {
    id: 'opp-4',
    title: 'EV Two-Wheeler Multi-Brand Service & Battery Care Hub',
    category: 'Asset-Light / Service Business',
    minBudget: 600000,
    maxBudget: 1500000,
    estimatedMonthlyRevenue: '₹3.0L – ₹6.5L (Illustrative)',
    estimatedMargin: '28% – 36%',
    breakEvenMonths: '10 – 14 months',
    cityTierSuitability: 'Tier 1 & Tier 2 Cities',
    summary: 'Specialized diagnostics, spare parts, and AMC servicing center for gig-economy delivery riders and daily EV commuters.',
    tags: ['Sustainable & Green Products', 'Logistics & Hyperlocal Delivery', 'Home Services & Maintenance'],
    skillsRequired: ['Operations & Supply Chain', 'Sales & Business Development', 'Customer Support & Community'],
    compliances: ['Shop & Establishment License', 'GST Registration', 'Udyam MSME Registration', 'Hazardous Waste / Battery Disposal Tie-up'],
    capexBreakdown: [
      { item: 'EV Diagnostic Tools & Lifts', amount: 350000 },
      { item: 'Workshop Lease Deposit', amount: 250000 },
      { item: 'Spare Parts Inventory', amount: 300000 },
      { item: 'Technician Training & Branding', amount: 100000 }
    ]
  },
  {
    id: 'opp-5',
    title: 'Vernacular Job-Readiness & FinLit Cohort Academy',
    category: 'Tech / Micro-SaaS',
    minBudget: 100000,
    maxBudget: 350000,
    estimatedMonthlyRevenue: '₹1.2L – ₹3.0L (Illustrative)',
    estimatedMargin: '48% – 62%',
    breakEvenMonths: '3 – 6 months',
    cityTierSuitability: 'Tier 2 & Tier 3 Focus',
    summary: 'Live weekend cohorts in Hindi, Marathi, Tamil, or Telugu teaching practical Excel, GST filing, and digital sales to college graduates.',
    tags: ['EdTech & Skill Training', 'B2B SaaS & Tech Services'],
    skillsRequired: ['Teaching / Mentoring', 'Digital Marketing & Social Media', 'Customer Support & Community'],
    compliances: ['Udyam MSME Registration', 'GST Registration', 'Payment Gateway Compliance'],
    capexBreakdown: [
      { item: 'LMS & Video Recording Gear', amount: 65000 },
      { item: 'Curriculum & Community Platform', amount: 45000 },
      { item: 'Instagram / YouTube Ads', amount: 90000 }
    ]
  },
  {
    id: 'opp-6',
    title: 'Solar Rooftop & Energy Audit Consultancy',
    category: 'B2B Agency / Consulting',
    minBudget: 350000,
    maxBudget: 900000,
    estimatedMonthlyRevenue: '₹2.8L – ₹7.0L (Illustrative)',
    estimatedMargin: '25% – 35%',
    breakEvenMonths: '6 – 9 months',
    cityTierSuitability: 'Tier 1, 2 & Industrial Belts',
    summary: 'Facilitate PM Surya Ghar residential subsidies and commercial rooftop installations by partnering with Empaneled EPC vendors.',
    tags: ['Sustainable & Green Products', 'Home Services & Maintenance'],
    skillsRequired: ['Sales & Business Development', 'Operations & Supply Chain', 'Finance & Accounting'],
    compliances: ['GST Registration', 'DISCOM Vendor Empanelment', 'Udyam MSME Registration'],
    capexBreakdown: [
      { item: 'Site Survey & Audit Equipment', amount: 120000 },
      { item: 'DISCOM Registration & Working Capital', amount: 230000 },
      { item: 'Local Lead Generation & Sales Team', amount: 150000 }
    ]
  }
];

export const formatINR = (amount: any) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  const num = Number(amount);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
};

export async function generateGeminiJSON(promptText: string, systemInstruction: string) {
  const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
  const model = 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: promptText }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
  };

  let delay = 1000;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        if (response.status === 429 || response.status >= 500) throw new Error(`HTTP ${response.status}`);
        throw new Error(`API Error: ${response.status}`);
      }
      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty response from AI model');
      return JSON.parse(rawText);
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
    }
  }
}
