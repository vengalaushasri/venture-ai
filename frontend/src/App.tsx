// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
import {
  Rocket, Sparkles, MapPin, Wallet, Compass, CheckCircle2, AlertTriangle,
  ArrowRight, LayoutDashboard, ShieldCheck, Clock, FileText, LogOut, Plus,
  Search, ChevronRight, X, Loader2, RefreshCw, Menu, SlidersHorizontal, BarChart3
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile
} from 'firebase/auth';
import {
  getFirestore, doc, setDoc, getDoc, collection, addDoc, onSnapshot, deleteDoc
} from 'firebase/firestore';
import {
  INDIAN_STATES, INTEREST_OPTIONS, SKILL_OPTIONS, BUSINESS_CATEGORIES,
  CURATED_OPPORTUNITIES, formatINR, generateGeminiJSON
} from './data/ventureData';

const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'venture-ai-india';

let auth = null;
let db = null;
if (firebaseConfig) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error('Firebase init error:', e);
  }
}

const Badge = ({ children, variant = 'indigo' }) => {
  const styles = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    purple: 'bg-purple-50 text-purple-700 border-purple-200/80',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
    slate: 'bg-slate-100 text-slate-700 border-slate-200'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[variant] || styles.indigo}`}>
      {children}
    </span>
  );
};

const DemoDisclaimerBanner = ({ text = 'Illustrative financial projections for planning purposes only. Validate local vendor quotes, unit economics, and regulatory norms before investing.' }) => (
  <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50/80 border border-amber-200/80 text-amber-900 text-xs">
    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
    <span>{text}</span>
  </div>
);

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (e) {}
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser && !firebaseUser.isAnonymous) {
        setUser(firebaseUser);
        setIsDemoMode(false);
      } else if (firebaseUser && firebaseUser.isAnonymous && isDemoMode) {
        setUser(firebaseUser);
      } else if (!isDemoMode) {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [isDemoMode]);

  useEffect(() => {
    if (!user || !db || isDemoMode) return;
    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    getDoc(profileRef).then((snap) => { if (snap.exists()) setProfile(snap.data()); }).catch(() => {});

    const plansCol = collection(db, 'artifacts', appId, 'users', user.uid, 'plans');
    const unsubPlans = onSnapshot(plansCol, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setSavedPlans(list);
    }, () => {});
    return () => unsubPlans();
  }, [user, isDemoMode]);

  const enterDemoAccount = async () => {
    setIsDemoMode(true);
    setUser({ uid: 'demo-founder-in', email: 'arjun.sharma@ventureai.in', displayName: 'Arjun Sharma' });
    if (auth && !auth.currentUser) {
      try { await signInAnonymously(auth); } catch (e) {}
    }
    setProfile({
      fullName: 'Arjun Sharma',
      budgetINR: 500000,
      city: 'Bengaluru',
      state: 'Karnataka',
      interests: ['Food & Beverage / Cloud Kitchen', 'D2C & E-Commerce', 'Sustainable & Green Products'],
      skills: ['Sales & Business Development', 'Digital Marketing & Social Media', 'Operations & Supply Chain'],
      experience: '1-3 years',
      availableTime: 'Full-time (40+ hrs/week)',
      businessCategory: 'D2C Brand / E-Commerce'
    });
    if (savedPlans.length === 0) {
      setSavedPlans([{
        id: 'demo-plan-1',
        title: 'Specialty Millet & Healthy Snacks D2C Brand',
        category: 'D2C Brand / E-Commerce',
        budgetINR: 450000,
        city: 'Bengaluru',
        feasibilityScore: 84,
        breakEvenMonths: 8,
        createdAt: Date.now() - 86400000 * 2,
        isDemo: true,
        summary: 'High alignment with urban Bengaluru health-conscious consumers and low initial fixed overhead.'
      }]);
    }
    setCurrentPage('dashboard');
  };

  const handleSaveProfile = async (newProfileData) => {
    setProfile(newProfileData);
    if (user && db && !isDemoMode) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'), { ...newProfileData, updatedAt: Date.now() }, { merge: true });
      } catch (err) {}
    }
    setCurrentPage('dashboard');
  };

  const handleSavePlan = async (planData) => {
    const newPlan = { ...planData, createdAt: Date.now() };
    if (user && db && !isDemoMode) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'plans'), newPlan);
      } catch (err) {
        setSavedPlans((prev) => [{ id: `local-${Date.now()}`, ...newPlan }, ...prev]);
      }
    } else {
      setSavedPlans((prev) => [{ id: `demo-${Date.now()}`, ...newPlan }, ...prev]);
    }
  };

  const handleDeletePlan = async (planId) => {
    if (user && db && !isDemoMode && !planId.startsWith('local-')) {
      try { await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'plans', planId)); } catch (err) {}
    } else {
      setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
    }
  };

  const handleLogout = async () => {
    if (auth && !isDemoMode) {
      try { await signOut(auth); } catch (e) {}
    }
    setIsDemoMode(false);
    setUser(null);
    setProfile(null);
    setSavedPlans([]);
    setCurrentPage('landing');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
        <p className="text-sm text-slate-500 font-medium">Loading VentureAI workspace...</p>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'discovery', label: 'Discover Ideas', icon: Compass },
    { id: 'recommendations', label: 'AI Recommendations', icon: Sparkles },
    { id: 'validator', label: 'Idea Validator', icon: ShieldCheck },
    { id: 'onboarding', label: 'Founder Profile', icon: SlidersHorizontal }
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 font-sans antialiased">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button onClick={() => setCurrentPage(user ? 'dashboard' : 'landing')} className="flex items-center gap-2.5 text-left group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight text-slate-900">VentureAI</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">India</span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block leading-none">Startup Discovery & Feasibility Copilot</p>
            </div>
          </button>

          {user ? (
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'}`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <a href="#features" className="hover:text-indigo-600">Capabilities</a>
            </nav>
          )}

          <div className="flex items-center gap-3">
            {user ? (
              <>
                {isDemoMode && (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                    Demo Workspace
                  </span>
                )}
                <button onClick={handleLogout} title="Sign out" className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                  <LogOut className="w-4 h-4" />
                </button>
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-lg text-slate-600">
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <button onClick={() => setCurrentPage('auth')} className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600">
                  Log in
                </button>
                <button onClick={enterDemoAccount} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1.5">
                  Try Demo <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {user && mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setCurrentPage(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${currentPage === item.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'}`}
                >
                  <Icon className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main>
        {currentPage === 'landing' && <LandingPage onStartAuth={() => setCurrentPage('auth')} onTryDemo={enterDemoAccount} />}
        {currentPage === 'auth' && (
          <AuthPage
            auth={auth}
            onSuccess={(u, isNew) => { setUser(u); setIsDemoMode(false); setCurrentPage(isNew ? 'onboarding' : 'dashboard'); }}
            onTryDemo={enterDemoAccount}
            onBack={() => setCurrentPage('landing')}
          />
        )}
        {user && currentPage === 'onboarding' && <OnboardingPage initialProfile={profile} user={user} onSave={handleSaveProfile} />}
        {user && currentPage === 'dashboard' && (
          <DashboardPage
            user={user}
            profile={profile}
            savedPlans={savedPlans}
            isDemoMode={isDemoMode}
            onNavigate={setCurrentPage}
            onSelectOpportunity={(opp) => { setSelectedOpportunity(opp); setCurrentPage('validator'); }}
            onDeletePlan={handleDeletePlan}
          />
        )}
        {user && currentPage === 'discovery' && (
          <DiscoveryPage
            profile={profile}
            onValidateOpportunity={(opp) => { setSelectedOpportunity(opp); setCurrentPage('validator'); }}
            onSavePlan={handleSavePlan}
          />
        )}
        {user && currentPage === 'recommendations' && (
          <RecommendationsPage
            profile={profile}
            onValidateIdea={(ideaObj) => { setSelectedOpportunity(ideaObj); setCurrentPage('validator'); }}
            onSavePlan={handleSavePlan}
          />
        )}
        {user && currentPage === 'validator' && (
          <ValidatorPage
            profile={profile}
            prefillIdea={selectedOpportunity}
            onClearPrefill={() => setSelectedOpportunity(null)}
            onSavePlan={handleSavePlan}
          />
        )}
      </main>
    </div>
  );
}

function LandingPage({ onStartAuth, onTryDemo }) {
  return (
    <div className="bg-white">
      <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" /> AI Venture Intelligence for Indian Entrepreneurs
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Turn your budget & skills into a{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                validated Indian business.
              </span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed">
              Discover tailored business opportunities across Tier 1, 2 & 3 Indian cities. Estimate INR capital requirements, model unit economics, check GST/FSSAI compliance, and generate a 90-day launch plan.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={onStartAuth} className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base flex items-center justify-center gap-2">
                Create Free Founder Account <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={onTryDemo} className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base border border-slate-200">
                Explore Instant Demo
              </button>
            </div>
          </div>

          <div className="mt-16 max-w-5xl mx-auto rounded-2xl border border-slate-200/90 bg-white shadow-xl overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">VentureAI Feasibility Engine — Sample Preview</span>
              <Badge variant="purple">Illustrative Demo Output</Badge>
            </div>
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-xs font-semibold text-indigo-600 uppercase">Founder Inputs</div>
                <div className="mt-3 space-y-2 text-sm text-slate-700">
                  <div className="flex justify-between"><span className="text-slate-500">Budget:</span> <span className="font-semibold">₹5.00 Lakhs</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">City:</span> <span className="font-semibold">Bengaluru, KA</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Focus:</span> <span className="font-semibold">D2C & Healthy Foods</span></div>
                </div>
              </div>
              <div className="p-5 rounded-xl bg-indigo-50/50 border border-indigo-100">
                <div className="text-xs font-semibold text-indigo-700 uppercase">Feasibility Scorecard</div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-indigo-600">84</span>
                  <span className="text-sm text-slate-500">/ 100 Viability Index</span>
                </div>
                <p className="mt-2 text-xs text-slate-600">Strong capital efficiency via contract manufacturing and ONDC distribution.</p>
              </div>
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-xs font-semibold text-purple-700 uppercase">India Regulatory Checklist</div>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Udyam MSME Registration</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> FSSAI State Food License</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> GSTIN for E-Commerce</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Compass, title: 'Budget-Matched Discovery', desc: 'Filter curated business models from ₹75,000 micro-agencies to ₹15 Lakh retail hubs.' },
            { icon: BarChart3, title: 'INR Financial Modeling', desc: 'Visualize CAPEX allocation and illustrative 12-month revenue vs. cost trajectories.' },
            { icon: ShieldCheck, title: 'AI Idea Stress-Testing', desc: 'Get an objective feasibility score, India compliance checklist, and 90-day launch plan.' }
          ].map((f, idx) => {
            const Icon = f.icon;
            return (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200/80">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function AuthPage({ auth, onSuccess, onTryDemo, onBack }) {
  const [isRegister, setIsRegister] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!auth) {
        onSuccess({ uid: `local-${Date.now()}`, email, displayName: fullName || email.split('@')[0] }, isRegister);
        return;
      }
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (fullName.trim()) await updateProfile(cred.user, { displayName: fullName.trim() });
        onSuccess(cred.user, true);
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        onSuccess(cred.user, false);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8">
        <button onClick={onBack} className="text-xs font-medium text-slate-500 hover:text-indigo-600 mb-6">← Back to overview</button>
        <h2 className="text-2xl font-bold text-slate-900">{isRegister ? 'Create your VentureAI account' : 'Welcome back, Founder'}</h2>
        {error && <div className="mt-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-xs">{error}</div>}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g., Priya Nair" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="founder@example.com" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isRegister ? 'Create Account & Start Onboarding' : 'Sign In to Dashboard'}
          </button>
        </form>
        <div className="mt-5 pt-5 border-t border-slate-100 text-center space-y-3">
          <button type="button" onClick={onTryDemo} className="w-full py-2.5 px-4 rounded-lg bg-purple-50 text-purple-700 font-semibold text-xs border border-purple-200">
            Skip Sign-Up — Launch Instant Demo Account
          </button>
          <p className="text-xs text-slate-500">
            {isRegister ? 'Already have an account?' : "Don't have an account yet?"}{' '}
            <button type="button" onClick={() => setIsRegister(!isRegister)} className="text-indigo-600 font-semibold hover:underline">
              {isRegister ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function OnboardingPage({ initialProfile, user, onSave }) {
  const [fullName, setFullName] = useState(initialProfile?.fullName || user?.displayName || '');
  const [budgetINR, setBudgetINR] = useState(initialProfile?.budgetINR || 500000);
  const [city, setCity] = useState(initialProfile?.city || 'Pune');
  const [state, setState] = useState(initialProfile?.state || 'Maharashtra');
  const [interests, setInterests] = useState(initialProfile?.interests || ['D2C & E-Commerce']);
  const [skills, setSkills] = useState(initialProfile?.skills || ['Sales & Business Development']);
  const [experience, setExperience] = useState(initialProfile?.experience || '1-3 years');
  const [availableTime, setAvailableTime] = useState(initialProfile?.availableTime || 'Part-time (15-25 hrs/week)');
  const [businessCategory, setBusinessCategory] = useState(initialProfile?.businessCategory || 'D2C Brand / E-Commerce');

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) {
      if (list.length > 1) setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      fullName: fullName.trim() || 'Founder',
      budgetINR: Number(budgetINR),
      city: city.trim() || 'Bengaluru',
      state,
      interests,
      skills,
      experience,
      availableTime,
      businessCategory
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Badge variant="indigo">Founder Calibration</Badge>
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 mb-6">Configure Your Entrepreneur Profile</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Name</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Investment Budget (INR) — <span className="text-indigo-600 font-bold">{formatINR(budgetINR)}</span>
            </label>
            <input type="number" min={25000} step={25000} required value={budgetINR} onChange={(e) => setBudgetINR(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
            <div className="flex gap-2 mt-2">
              {[100000, 300000, 500000, 1000000].map((preset) => (
                <button key={preset} type="button" onClick={() => setBudgetINR(preset)} className={`px-2 py-1 rounded text-[11px] font-medium border ${budgetINR === preset ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                  {formatINR(preset)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target City</label>
            <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">State</label>
            <select value={state} onChange={(e) => setState(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
              {INDIAN_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Experience</label>
            <select value={experience} onChange={(e) => setExperience(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="First-time / Student">First-time / Student</option>
              <option value="1-3 years">1–3 years</option>
              <option value="3-7 years">3–7 years</option>
              <option value="7+ years">7+ years</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available Time</label>
            <select value={availableTime} onChange={(e) => setAvailableTime(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="Side-hustle (8-15 hrs/week)">Side-hustle (8–15 hrs/wk)</option>
              <option value="Part-time (15-25 hrs/week)">Part-time (15–25 hrs/wk)</option>
              <option value="Full-time (40+ hrs/week)">Full-time (40+ hrs/wk)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Category</label>
            <select value={businessCategory} onChange={(e) => setBusinessCategory(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
              {BUSINESS_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Industry Interests</label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => (
              <button key={item} type="button" onClick={() => toggleItem(interests, setInterests, item)} className={`px-3 py-1.5 rounded-full text-xs font-medium border ${interests.includes(item) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Core Strengths & Skills</label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map((item) => (
              <button key={item} type="button" onClick={() => toggleItem(skills, setSkills, item)} className={`px-3 py-1.5 rounded-full text-xs font-medium border ${skills.includes(item) ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center gap-2">
            Save Profile & Go to Dashboard <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

function DashboardPage({ user, profile, savedPlans, isDemoMode, onNavigate, onSelectOpportunity, onDeletePlan }) {
  const budget = profile?.budgetINR || 500000;
  const city = profile?.city || 'Bengaluru';
  const state = profile?.state || 'Karnataka';

  const matchedOpportunities = useMemo(() => {
    return CURATED_OPPORTUNITIES.map((opp) => {
      let score = 50;
      if (budget >= opp.minBudget) score += 25;
      else if (budget >= opp.minBudget * 0.7) score += 10;
      if (profile?.interests?.some((i) => opp.tags.includes(i))) score += 15;
      if (profile?.skills?.some((s) => opp.skillsRequired.includes(s))) score += 10;
      return { ...opp, matchScore: Math.min(98, score) };
    }).sort((a, b) => b.matchScore - a.matchScore);
  }, [budget, profile]);

  const cashflowChartData = useMemo(() => {
    const monthlyRevBase = Math.round(budget * 0.28);
    const monthlyCostBase = Math.round(budget * 0.22);
    return Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const revenue = Math.round(monthlyRevBase * (0.55 + m * 0.11));
      const expense = Math.round(monthlyCostBase * (0.85 + m * 0.04));
      return { month: `M${m}`, Revenue: revenue, OperatingCost: expense };
    });
  }, [budget]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">Welcome back, {profile?.fullName || user?.displayName || 'Founder'}</h1>
            {isDemoMode && <Badge variant="purple">Demo Data</Badge>}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Planning ventures for <span className="font-semibold text-slate-700">{city}, {state}</span> with <span className="font-semibold text-indigo-600">{formatINR(budget)}</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => onNavigate('recommendations')} className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Generate AI Ideas
          </button>
          <button onClick={() => onNavigate('validator')} className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold border border-slate-200 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-600" /> Validate New Idea
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 text-xs"><span>Capital Budget</span><Wallet className="w-4 h-4 text-indigo-600" /></div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{formatINR(budget)}</div>
          <div className="mt-1 text-xs text-slate-500">{profile?.businessCategory || 'Flexible Category'}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 text-xs"><span>Target Market</span><MapPin className="w-4 h-4 text-purple-600" /></div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{city}</div>
          <div className="mt-1 text-xs text-slate-500">{state}, India</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 text-xs"><span>Commitment & Exp.</span><Clock className="w-4 h-4 text-emerald-600" /></div>
          <div className="mt-2 text-lg font-bold text-slate-900">{profile?.availableTime?.split(' ')[0] || 'Full-time'}</div>
          <div className="mt-1 text-xs text-slate-500">{profile?.experience || '1–3 years'}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 text-xs"><span>Saved Venture Plans</span><FileText className="w-4 h-4 text-amber-600" /></div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{savedPlans.length}</div>
          <div className="mt-1 text-xs text-indigo-600 cursor-pointer hover:underline" onClick={() => onNavigate('discovery')}>Browse catalog →</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/90 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Illustrative 12-Month Cash-Flow Trajectory</h2>
              <p className="text-xs text-slate-500">Modeled on {formatINR(budget)} in {city}</p>
            </div>
            <Badge variant="amber">Illustrative Model</Badge>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflowChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend />
                <Area type="monotone" dataKey="Revenue" name="Est. Revenue" stroke="#4f46e5" fill="#e0e7ff" strokeWidth={2.5} />
                <Area type="monotone" dataKey="OperatingCost" name="Est. Cost" stroke="#9333ea" fill="#f3e8ff" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <DemoDisclaimerBanner />
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-4">Your Saved Business Plans ({savedPlans.length})</h2>
            {savedPlans.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center border border-dashed border-slate-200 rounded-xl">No saved plans yet.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {savedPlans.map((plan) => (
                  <div key={plan.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex justify-between items-start gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{plan.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{formatINR(plan.budgetINR)} · {plan.city}</p>
                    </div>
                    <button onClick={() => onDeletePlan(plan.id)} className="text-slate-400 hover:text-rose-600 p-1"><X className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => onNavigate('validator')} className="mt-5 w-full py-2.5 px-4 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> Evaluate Another Business Idea
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Top Profile-Matched Opportunities</h2>
          <button onClick={() => onNavigate('discovery')} className="text-sm font-semibold text-indigo-600 flex items-center gap-1">
            View all <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {matchedOpportunities.slice(0, 3).map((opp) => (
            <div key={opp.id} className="bg-white p-5 rounded-2xl border border-slate-200/90 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="indigo">{opp.category}</Badge>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">{opp.matchScore}% Fit</span>
                </div>
                <h3 className="font-bold text-slate-900 text-base">{opp.title}</h3>
                <p className="text-xs text-slate-600 mt-2">{opp.summary}</p>
              </div>
              <button onClick={() => onSelectOpportunity(opp)} className="mt-5 w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5">
                Run Feasibility Simulation <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DiscoveryPage({ profile, onValidateOpportunity, onSavePlan }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxBudgetFilter, setMaxBudgetFilter] = useState(2000000);
  const [activeModalOpp, setActiveModalOpp] = useState(null);

  const filteredOpportunities = useMemo(() => {
    return CURATED_OPPORTUNITIES.filter((opp) => {
      const matchesQuery = opp.title.toLowerCase().includes(searchQuery.toLowerCase()) || opp.summary.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || opp.category === selectedCategory;
      return matchesQuery && matchesCategory && opp.minBudget <= maxBudgetFilter;
    });
  }, [searchQuery, selectedCategory, maxBudgetFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Badge variant="indigo">Curated Indian Venture Models</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">Discover Business Opportunities</h1>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search D2C, cloud kitchen, EV..." className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm" />
        </div>
        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm bg-white">
          <option value="All">All Categories</option>
          {BUSINESS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
            <span>Max Capital:</span>
            <span className="text-indigo-600 font-bold">{formatINR(maxBudgetFilter)}</span>
          </div>
          <input type="range" min={100000} max={2000000} step={50000} value={maxBudgetFilter} onChange={(e) => setMaxBudgetFilter(Number(e.target.value))} className="w-full accent-indigo-600" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOpportunities.map((opp) => (
          <div key={opp.id} className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between">
            <div>
              <Badge variant="indigo">{opp.category}</Badge>
              <h3 className="text-lg font-bold text-slate-900 mt-3">{opp.title}</h3>
              <p className="text-xs text-slate-600 mt-2">{opp.summary}</p>
              <div className="mt-4 p-3.5 rounded-xl bg-slate-50 space-y-1.5 text-xs">
                <div className="flex justify-between"><span>Capital:</span><span className="font-bold">{formatINR(opp.minBudget)} – {formatINR(opp.maxBudget)}</span></div>
                <div className="flex justify-between"><span>Est. Revenue:</span><span className="font-semibold text-indigo-700">{opp.estimatedMonthlyRevenue}</span></div>
                <div className="flex justify-between"><span>Break-even:</span><span className="font-semibold">{opp.breakEvenMonths}</span></div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
              <button onClick={() => setActiveModalOpp(opp)} className="flex-1 py-2 px-3 rounded-lg border border-slate-200 text-xs font-semibold">CAPEX Details</button>
              <button onClick={() => onValidateOpportunity(opp)} className="flex-1 py-2 px-3 rounded-lg bg-indigo-600 text-white text-xs font-semibold">AI Validate</button>
            </div>
          </div>
        ))}
      </div>

      {activeModalOpp && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-bold text-slate-900">{activeModalOpp.title}</h3>
              <button onClick={() => setActiveModalOpp(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-2">
              {activeModalOpp.capexBreakdown.map((row, idx) => (
                <div key={idx} className="flex justify-between p-3 rounded-lg bg-slate-50 text-sm">
                  <span>{row.item}</span>
                  <span className="font-bold">{formatINR(row.amount)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => { onSavePlan({ title: activeModalOpp.title, category: activeModalOpp.category, budgetINR: activeModalOpp.minBudget, city: profile?.city || 'India' }); setActiveModalOpp(null); }} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold">Save Plan</button>
              <button onClick={() => { const c = activeModalOpp; setActiveModalOpp(null); onValidateOpportunity(c); }} className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">Validate with AI</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RecommendationsPage({ profile, onValidateIdea, onSavePlan }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [customFocus, setCustomFocus] = useState('');

  const fetchAIRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const ctx = profile || { budgetINR: 500000, city: 'Bengaluru', state: 'Karnataka', interests: ['D2C & E-Commerce'], skills: ['Sales & Business Development'], experience: '1-3 years', availableTime: 'Full-time', businessCategory: 'D2C Brand / E-Commerce' };
      const sys = `You are VentureAI, an Indian startup advisor. Return strictly valid JSON: {"recommendations":[{"title":"string","category":"string","fitScore":85,"estimatedCapitalINR":450000,"estimatedMonthlyRevenueINR":180000,"breakEvenMonths":8,"whyItFits":"string","revenueModel":"string","firstThreeSteps":["s1","s2","s3"]}]}`;
      const prompt = `Generate 3 tailored Indian business opportunities for City: ${ctx.city}, ${ctx.state}, Budget: ₹${ctx.budgetINR}, Skills: ${ctx.skills?.join(', ')}, Focus: ${customFocus}`;
      const res = await generateGeminiJSON(prompt, sys);
      if (res?.recommendations) setRecommendations(res.recommendations);
      else throw new Error('Invalid format');
    } catch (err) {
      setError('Using profile-matched fallback recommendations (set VITE_GEMINI_API_KEY in .env for live Gemini responses).');
      setRecommendations([
        {
          title: `Hyperlocal B2B Supply Partner in ${profile?.city || 'Your City'}`,
          category: 'B2B Agency / Consulting',
          fitScore: 88,
          estimatedCapitalINR: Math.min(profile?.budgetINR || 400000, 350000),
          estimatedMonthlyRevenueINR: 165000,
          breakEvenMonths: 6,
          whyItFits: 'Low fixed overhead with recurring orders from local cloud kitchens and retail outlets.',
          revenueModel: 'Recurring B2B wholesale margins',
          firstThreeSteps: ['Survey 25 local businesses', 'Partner with 2 manufacturers', 'Close first 5 monthly retainers']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (recommendations.length === 0) fetchAIRecommendations(); }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Badge variant="purple">Gemini AI Matchmaker</Badge>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">Personalized AI Venture Recommendations</h1>
        </div>
        <div className="flex gap-2.5">
          <input type="text" value={customFocus} onChange={(e) => setCustomFocus(e.target.value)} placeholder="Optional focus..." className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <button onClick={fetchAIRecommendations} disabled={loading} className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />} Regenerate
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {recommendations.map((rec, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between mb-3">
                <Badge variant="indigo">{rec.category}</Badge>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">{rec.fitScore}% Fit</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{rec.title}</h3>
              <p className="text-xs text-slate-600 mt-2">{rec.whyItFits}</p>
              <div className="mt-4 p-3.5 rounded-xl bg-indigo-50/50 space-y-1.5 text-xs">
                <div className="flex justify-between"><span>Capital Needed:</span><span className="font-bold">{formatINR(rec.estimatedCapitalINR)}</span></div>
                <div className="flex justify-between"><span>Est. Monthly Rev:</span><span className="font-bold text-indigo-700">{formatINR(rec.estimatedMonthlyRevenueINR)}</span></div>
                <div className="flex justify-between"><span>Break-even:</span><span className="font-semibold">{rec.breakEvenMonths} months</span></div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2">
              <button onClick={() => onSavePlan({ title: rec.title, category: rec.category, budgetINR: rec.estimatedCapitalINR, city: profile?.city || 'India', feasibilityScore: rec.fitScore })} className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold">Save</button>
              <button onClick={() => onValidateIdea({ title: rec.title, minBudget: rec.estimatedCapitalINR, summary: rec.whyItFits })} className="flex-1 py-2 px-3 rounded-lg bg-indigo-600 text-white text-xs font-semibold">Feasibility Report</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ValidatorPage({ profile, prefillIdea, onClearPrefill, onSavePlan }) {
  const [ideaTitle, setIdeaTitle] = useState(prefillIdea?.title || '');
  const [ideaDescription, setIdeaDescription] = useState(prefillIdea?.summary || '');
  const [targetCity, setTargetCity] = useState(profile?.city || 'Hyderabad');
  const [plannedBudget, setPlannedBudget] = useState(prefillIdea?.minBudget || profile?.budgetINR || 500000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);
  const [planSaved, setPlanSaved] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState({});
  const [simRent, setSimRent] = useState(15000);
  const [simPrice, setSimPrice] = useState(500);
  const [simCustomersPerDay, setSimCustomersPerDay] = useState(8);

  const toggleStep = (key) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allRoadmapSteps = [
    ...(report?.launchPlan90Days?.days1to30 || []),
    ...(report?.launchPlan90Days?.days31to60 || []),
    ...(report?.launchPlan90Days?.days61to90 || [])
  ];
  const completedCount = Object.values(checkedSteps).filter(Boolean).length;
  const readinessPercent = allRoadmapSteps.length
    ? Math.round((completedCount / allRoadmapSteps.length) * 100)
    : 0;

  const liveSimulation = useMemo(() => {
    const monthlyRev = simPrice * simCustomersPerDay * 26;
    const variableCost = Math.round(monthlyRev * 0.40);
    const totalMonthlyCost = simRent + variableCost + 15000;
    const monthlyProfit = monthlyRev - totalMonthlyCost;
    const budget = Number(plannedBudget) || 500000;
    const breakEven = monthlyProfit > 0 ? Math.ceil(budget / monthlyProfit) : null;

    const projection = Array.from({ length: 6 }, (_, i) => {
      const m = i + 1;
      const rampUp = Math.min(1, 0.4 + m * 0.12);
      return {
        month: `M${m}`,
        revenue: Math.round(monthlyRev * rampUp),
        cost: Math.round(simRent + 15000 + variableCost * rampUp)
      };
    });

    return { monthlyRev, totalMonthlyCost, monthlyProfit, breakEven, projection };
  }, [simRent, simPrice, simCustomersPerDay, plannedBudget]);

  useEffect(() => {
    if (prefillIdea) {
      setIdeaTitle(prefillIdea.title || '');
      setIdeaDescription(prefillIdea.summary || '');
      if (prefillIdea.minBudget) setPlannedBudget(prefillIdea.minBudget);
      onClearPrefill?.();
    }
  }, [prefillIdea]);

  const runValidation = async (e) => {
    e?.preventDefault();
    if (!ideaTitle.trim()) return;
    setLoading(true);
    setError('');
    setPlanSaved(false);
    setCheckedSteps({});

    try {
      const sys = `You are VentureAI's Startup Feasibility Analyst for India. Return strictly valid JSON: {"feasibilityScore":78,"verdictHeadline":"string","marketDemandAnalysis":"string","competitiveLandscape":"string","unitEconomicsSummary":"string","estimatedBreakEvenMonths":8,"capexAllocation":[{"category":"Setup","amountINR":150000}],"monthlyProjection":[{"month":"M1","revenue":40000,"cost":75000}],"regulatoryChecklist":["Udyam MSME"],"keyRisks":[{"risk":"string","mitigation":"string"}],"launchPlan90Days":{"days1to30":["s1"],"days31to60":["s2"],"days61to90":["s3"]}}`;
      const prompt = `Validate "${ideaTitle}" in ${targetCity}, India with budget ₹${plannedBudget}. Details: ${ideaDescription}`;
      const res = await generateGeminiJSON(prompt, sys);
      setReport(res);
    } catch (err) {
      setError('Generated structured illustrative feasibility model (configure VITE_GEMINI_API_KEY in .env for live AI analysis).');
      const b = Number(plannedBudget) || 500000;
      setReport({
        feasibilityScore: 79,
        verdictHeadline: `Viable with disciplined working-capital control in ${targetCity}`,
        marketDemandAnalysis: `Growing urban adoption in ${targetCity} supports niche differentiation when CAC stays below 20% of order value.`,
        competitiveLandscape: 'Fragmented local operators; winning requires hyperlocal trust and reliable turnaround.',
        unitEconomicsSummary: `With ${formatINR(b)} capital, keeping fixed overhead under 35% of Month-4 revenue preserves runway.`,
        estimatedBreakEvenMonths: 7,
        capexAllocation: [
          { category: 'Core Setup & Equipment', amountINR: Math.round(b * 0.35) },
          { category: 'Initial Inventory / Tech', amountINR: Math.round(b * 0.25) },
          { category: 'Marketing & Launch', amountINR: Math.round(b * 0.20) },
          { category: 'Working Capital Buffer', amountINR: Math.round(b * 0.20) }
        ],
        monthlyProjection: [
          { month: 'M1', revenue: Math.round(b * 0.08), cost: Math.round(b * 0.16) },
          { month: 'M2', revenue: Math.round(b * 0.14), cost: Math.round(b * 0.17) },
          { month: 'M3', revenue: Math.round(b * 0.21), cost: Math.round(b * 0.19) },
          { month: 'M4', revenue: Math.round(b * 0.28), cost: Math.round(b * 0.21) },
          { month: 'M5', revenue: Math.round(b * 0.35), cost: Math.round(b * 0.23) },
          { month: 'M6', revenue: Math.round(b * 0.42), cost: Math.round(b * 0.25) }
        ],
        regulatoryChecklist: ['Udyam MSME Registration', 'Shop & Establishment License', 'GST Registration', 'Current Bank Account & UPI QR'],
        keyRisks: [{ risk: 'High early customer acquisition cost', mitigation: 'Start with direct WhatsApp outreach and B2B pilot tie-ups before paid ads.' }],
        launchPlan90Days: {
          days1to30: ['Complete Udyam MSME registration', 'Interview 15 prospective local customers', 'Finalize vendor quotes'],
          days31to60: ['Launch soft pilot with first 25 paying customers', 'Refine unit economics and delivery SLAs'],
          days61to90: ['Scale highest-converting acquisition channel', 'Set up monthly GST bookkeeping']
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <Badge variant="indigo">AI Feasibility & Launch Engine</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">Business Idea Validator & Launch Planner</h1>
      </div>

      <form onSubmit={runValidation} className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Idea Title *</label>
            <input type="text" required value={ideaTitle} onChange={(e) => setIdeaTitle(e.target.value)} placeholder="e.g., Cold-Pressed Juice & Salad Kitchen for IT Parks" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target City</label>
              <input type="text" required value={targetCity} onChange={(e) => setTargetCity(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Budget (INR)</label>
              <input type="number" min={25000} step={25000} required value={plannedBudget} onChange={(e) => setPlannedBudget(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Concept & Revenue Model</label>
          <textarea rows={3} value={ideaDescription} onChange={(e) => setIdeaDescription(e.target.value)} placeholder="Target customer, pricing, and sales channels..." className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Generate Feasibility & Launch Plan
          </button>
        </div>
      </form>

      {error && <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">{error}</div>}

      {report && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-2xl font-extrabold">{report.feasibilityScore}</span>
                <span className="text-[10px] uppercase">/ 100 Score</span>
              </div>
              <div>
                <Badge variant="emerald">Est. Break-even: {report.estimatedBreakEvenMonths} Months</Badge>
                <h2 className="text-xl font-bold text-slate-900 mt-1">{report.verdictHeadline}</h2>
                <p className="text-xs text-slate-600 mt-1">{report.unitEconomicsSummary}</p>
              </div>
            </div>
            <button
              onClick={() => { onSavePlan({ title: ideaTitle, budgetINR: Number(plannedBudget), city: targetCity, feasibilityScore: report.feasibilityScore }); setPlanSaved(true); }}
              disabled={planSaved}
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold shrink-0"
            >
              {planSaved ? 'Saved to Dashboard' : 'Save Launch Plan'}
            </button>
          </div>

          <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-200/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Interactive "What-If" Break-Even Simulator</h3>
                <p className="text-xs text-slate-600">Drag sliders to test real local costs in {targetCity} and watch the chart update live.</p>
              </div>
              <Badge variant={liveSimulation.monthlyProfit > 0 ? 'emerald' : 'amber'}>
                {liveSimulation.breakEven
                  ? `Est. Break-even: ${liveSimulation.breakEven} months`
                  : 'Adjust price or customers to profit'}
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Monthly Rent / Fixed</span>
                  <span className="text-indigo-700">{formatINR(simRent)}</span>
                </div>
                <input type="range" min={0} max={100000} step={2500} value={simRent} onChange={(e) => setSimRent(Number(e.target.value))} className="w-full accent-indigo-600" />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Avg. Price / Customer</span>
                  <span className="text-indigo-700">{formatINR(simPrice)}</span>
                </div>
                <input type="range" min={100} max={5000} step={50} value={simPrice} onChange={(e) => setSimPrice(Number(e.target.value))} className="w-full accent-indigo-600" />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Customers / Day</span>
                  <span className="text-indigo-700">{simCustomersPerDay}</span>
                </div>
                <input type="range" min={1} max={50} step={1} value={simCustomersPerDay} onChange={(e) => setSimCustomersPerDay(Number(e.target.value))} className="w-full accent-indigo-600" />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2 text-xs text-slate-700 border-t border-indigo-100">
              <span>Full-Capacity Monthly Revenue: <strong className="text-slate-900">{formatINR(liveSimulation.monthlyRev)}</strong></span>
              <span>Est. Monthly Cost: <strong className="text-slate-900">{formatINR(liveSimulation.totalMonthlyCost)}</strong></span>
              <span>Est. Monthly Profit: <strong className={liveSimulation.monthlyProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}>{formatINR(liveSimulation.monthlyProfit)}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90">
              <h3 className="text-sm font-bold text-slate-900 mb-4">Illustrative CAPEX Allocation ({formatINR(plannedBudget)})</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.capexAllocation} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="category" width={130} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Bar dataKey="amountINR" name="Allocation" fill="#4f46e5" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90">
              <h3 className="text-sm font-bold text-slate-900 mb-4">6-Month Revenue vs. Operating Cost</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={liveSimulation.projection}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Legend />
                    <Area type="monotone" dataKey="revenue" name="Est. Revenue" stroke="#4f46e5" fill="#e0e7ff" strokeWidth={2} />
                    <Area type="monotone" dataKey="cost" name="Est. Cost" stroke="#9333ea" fill="#f3e8ff" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Market & Competition</h3>
              <p className="text-xs text-slate-600">{report.marketDemandAnalysis}</p>
              <p className="text-xs text-slate-600">{report.competitiveLandscape}</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">India Regulatory Checklist</h3>
              <ul className="space-y-1.5">
                {report.regulatoryChecklist?.map((item, idx) => (
                  <li key={idx} className="text-xs text-slate-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Risks & Mitigations</h3>
              {report.keyRisks?.map((r, idx) => (
                <div key={idx} className="text-xs p-2.5 rounded-lg bg-amber-50/60">
                  <div className="font-semibold">{r.risk}</div>
                  <div className="text-slate-600 mt-1">{r.mitigation}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">30-60-90 Day Launch Roadmap</h3>
                <p className="text-xs text-slate-500">Tick off tasks as you complete them to track launch readiness.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${readinessPercent}%` }}
                  />
                </div>
                <Badge variant={readinessPercent === 100 ? 'emerald' : 'indigo'}>
                  {readinessPercent}% Ready ({completedCount}/{allRoadmapSteps.length})
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { key: 'p1', label: 'Days 1–30: Setup & Validation', items: report.launchPlan90Days?.days1to30 },
                { key: 'p2', label: 'Days 31–60: Pilot & First Customers', items: report.launchPlan90Days?.days31to60 },
                { key: 'p3', label: 'Days 61–90: Optimize & Scale', items: report.launchPlan90Days?.days61to90 }
              ].map((phase) => (
                <div key={phase.key} className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="text-xs font-bold text-indigo-700 uppercase mb-3">{phase.label}</div>
                  <ul className="space-y-2.5">
                    {phase.items?.map((step, sIdx) => {
                      const stepId = `${phase.key}-${sIdx}`;
                      const isDone = !!checkedSteps[stepId];
                      return (
                        <li key={stepId}>
                          <label className="flex items-start gap-2.5 cursor-pointer group">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleStep(stepId)}
                              className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className={`text-xs transition-colors ${isDone ? 'line-through text-slate-400' : 'text-slate-700 group-hover:text-slate-900'}`}>
                              {step}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <DemoDisclaimerBanner />
        </div>
      )}
    </div>
  );
}