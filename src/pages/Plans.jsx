import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiService } from '../api';
import { 
  ShieldCheck, 
  Info, 
  Loader2, 
  CreditCard, 
  X, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Tv, 
  Megaphone,
  Rocket,
  Building,
  Globe2,
  Lock
} from 'lucide-react';
import './Plans.css';

const STRIPE_KEYS = {
  TEST_KEY: 'pk_test_51QXMnwGoExYliEVvZWtX57kEp0pympGoygrsomujWz3e0QQspmRqO0cEzdejsGX4iGTlNbcRc6NFmvv60sIII6wh00pDj3Tvms',
  LIVE_KEY: 'pk_live_51QXMnwGoExYliEVvUJ0Bej64womLcFqX4wS2abP0YHHCQwAdMAgFEAv1Tvxlk9Jrzx3kJ1gtNnS4BEjwb19Zo2oS00j60jbUuj'
};

export default function Plans() {
  const { currentUser, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [audienceTab, setAudienceTab] = useState('viewers'); // 'viewers' | 'advertisers'
  const [selectedCycle, setSelectedCycle] = useState('Monthly');
  const [advertiserFilter, setAdvertiserFilter] = useState('all'); // 'all' | 'creator' | 'smallBusiness' | 'corporate'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedPlans, setExpandedPlans] = useState({});

  const toggleExpand = (planId) => {
    setExpandedPlans(prev => ({
      ...prev,
      [planId]: !prev[planId]
    }));
  };

  const getPlanTagline = (plan) => {
    if (plan.tagline) return plan.tagline;
    const name = (plan.name || '').toLowerCase();
    if (name.includes('explorer') || name.includes('basic sd')) return 'Essential space entertainment on a budget.';
    if (name.includes('navigator') || name.includes('standard hd')) return 'Crisp high-definition streaming for true space enthusiasts.';
    if (name.includes('commander') || name.includes('premium hd')) return 'The ultimate HD viewing experience with priority access.';
    if (name.includes('cosmonaut') || name.includes('4k')) return 'Breathtaking cinematic immersion in stunning 4K resolution.';
    if (name.includes('creator launchpad') || name.includes('blogger 1')) return 'Kickstart your brand presence within a targeted space community.';
    if (name.includes('creator orbit') || name.includes('blogger 2')) return 'Double your impact and reach engaged science-fiction & science fans.';
    if (name.includes('enterprise spark') || name.includes('small business 1')) return 'Direct brand integration for growing businesses in tech and science.';
    if (name.includes('enterprise nebula') || name.includes('small business 2')) return 'Wider coverage and robust visibility across multiple iTV channels.';
    if (name.includes('galactic horizon') || name.includes('business 1')) return 'Substantial brand exposure for industry leaders and major innovators.';
    if (name.includes('cosmic syndicate') || name.includes('business 2')) return 'Ultimate network-wide dominance and premium title sponsorship integration.';
    return plan.description || '';
  };

  const getPlanCTA = (plan, isActive) => {
    if (isActive) return 'Current Active Plan';
    if (plan.ctaText) return plan.ctaText;
    const name = (plan.name || '').toLowerCase();
    if (name.includes('explorer')) return 'Start Exploring';
    if (name.includes('navigator')) return 'Choose Navigator';
    if (name.includes('commander')) return 'Go Commander';
    if (name.includes('cosmonaut') || name.includes('4k')) return 'Unlock 4K Ultra';
    if (name.includes('creator launchpad')) return 'Launch Campaign';
    if (name.includes('creator orbit')) return 'Expand Reach';
    if (name.includes('enterprise spark')) return 'Partner with Us';
    if (name.includes('enterprise nebula')) return 'Accelerate Growth';
    if (name.includes('galactic horizon')) return 'Secure Horizon';
    if (name.includes('cosmic syndicate')) return 'Claim Elite Status';
    return 'Select Plan';
  };

  const getPlanBadge = (plan) => {
    if (plan.badge) return plan.badge;
    const name = (plan.name || '').toLowerCase();
    if (name.includes('navigator')) return 'Most Popular';
    if (name.includes('commander')) return 'Recommended';
    if (name.includes('cosmonaut') && plan.billingCycle === 'Yearly') return 'Best Value';
    if (name.includes('creator orbit')) return 'Popular for Creators';
    if (name.includes('cosmic syndicate')) return 'Elite Corporate';
    return null;
  };

  const getPlanBenefits = (plan) => {
    if (!plan) return [];
    if (plan.benefits && plan.benefits.length > 0) {
      return plan.benefits;
    }
    const name = (plan.name || '').toLowerCase();
    if (name.includes('cosmonaut') || name.includes('4k')) {
      return [
        'Ultra-HD 4K streaming for awe-inspiring cosmic visuals.',
        'Zero ads, zero interruptions—pure stellar entertainment.',
        'Early access to original documentaries, director cuts, and high-end science features.',
        'Multi-screen streaming access across TV, mobile, tablet & desktop.'
      ];
    }
    if (name.includes('commander') || name.includes('premium')) {
      return [
        'Premium High Definition streaming with enhanced audio depth.',
        'Priority access to live space mission broadcasts and exclusive premieres.',
        'Multi-device streaming support.',
        'Full access to the ITV Space Community Platform.'
      ];
    }
    if (name.includes('navigator') || name.includes('standard')) {
      return [
        'Crystal-clear High Definition (HD) playback.',
        'Expanded access to featured films, news segments, and special releases.',
        'Uninterrupted, streamlined viewing experience.'
      ];
    }
    if (name.includes('explorer') || name.includes('basic') || name.includes('avod')) {
      return [
        'Standard Definition (SD) streaming across supported devices.',
        'Full access to our core library of space documentaries, sci-fi series, and indie films.',
        'Ad-supported streaming experience.'
      ];
    }
    if (plan.type === 'adsPlan') {
      return [
        'High-impact video commercial runs during daily broadcast programming',
        'Official press release published on ITV news page and network social media',
        'Targeted space demographic reach with audience impressions reporting'
      ];
    }
    return [
      'Unlimited streaming access to ITV catalogue',
      'High quality video playback',
      'Customer support'
    ];
  };

  // Payment Modal States
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [processing, setProcessing] = useState(false);

  const cardElementRef = useRef(null);
  const [stripeInstance, setStripeInstance] = useState(null);
  const [cardInstance, setCardInstance] = useState(null);

  useEffect(() => {
    async function loadPlans() {
      try {
        setLoading(true);
        const data = await ApiService.getPlans();
        // Remove internal admin test plans
        const filtered = (data || []).filter(p => !p.name.toLowerCase().includes('admin'));
        setPlans(filtered);
      } catch (err) {
        console.error("Failed to load plans:", err);
        setError("Failed to load plans. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    loadPlans();
  }, []);

  const isProduction = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
  const publishableKey = isProduction ? STRIPE_KEYS.LIVE_KEY : STRIPE_KEYS.TEST_KEY;

  // Mount Stripe Card Element
  useEffect(() => {
    if (!isModalOpen || !selectedPlan) return;

    let stripe = null;
    let elements = null;
    let card = null;

    const timer = setTimeout(() => {
      if (window.Stripe) {
        try {
          stripe = window.Stripe(publishableKey);
          setStripeInstance(stripe);

          elements = stripe.elements();
          card = elements.create('card', {
            style: {
              base: {
                color: '#ffffff',
                iconColor: '#00c6ff',
                fontFamily: '"Outfit", sans-serif',
                fontSize: '16px',
                '::placeholder': {
                  color: '#94a3b8'
                }
              },
              invalid: {
                color: '#ff6b6b',
                iconColor: '#ff6b6b'
              }
            }
          });
          setCardInstance(card);

          if (cardElementRef.current) {
            card.mount(cardElementRef.current);
          }
        } catch (e) {
          console.error("Stripe initialization error", e);
          setPaymentError("Unable to load Stripe.");
        }
      } else {
        setPaymentError("Stripe JS library could not be loaded.");
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (card) {
        try {
          card.unmount();
        } catch (e) {}
      }
    };
  }, [isModalOpen, selectedPlan]);

  const handleSelectPlan = (plan) => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const now = new Date();
    const activePlan = currentUser.activePlans?.find(ap => new Date(ap.expiryDate) > now);

    if (activePlan) {
      if (activePlan.planId === plan._id) {
        alert("This plan is already active on your account.");
        return;
      }

      const activePlanDetails = plans.find(p => p._id === activePlan.planId);
      if (activePlanDetails) {
        const activeRate = activePlanDetails.billingCycle === 'Yearly' ? activePlanDetails.amount / 12 : activePlanDetails.amount;
        const targetRate = plan.billingCycle === 'Yearly' ? plan.amount / 12 : plan.amount;

        if (targetRate < activeRate) {
          alert(`You cannot downgrade to a plan with a lower price than your current active plan (${activePlanDetails.name}).`);
          return;
        }
      }
    }

    setSelectedPlan(plan);
    setIsModalOpen(true);
    setPaymentError('');
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!stripeInstance || !cardInstance || !selectedPlan) return;

    setProcessing(true);
    setPaymentError('');

    try {
      const { token, error } = await stripeInstance.createToken(cardInstance);

      if (error) {
        setPaymentError(error.message);
        setProcessing(false);
        return;
      }

      await ApiService.purchasePlan(selectedPlan._id, token.id);
      await refreshUser();

      setIsModalOpen(false);
      setSelectedPlan(null);
      alert(`${selectedPlan.name} has been activated successfully!`);
      navigate('/profile');
    } catch (err) {
      console.error(err);
      setPaymentError(err.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="plans-loading">
        <Loader2 className="animate-spin" size={48} color="#007aff" />
        <p>Loading plans...</p>
      </div>
    );
  }

  const activeUserPlan = currentUser?.activePlans?.find(ap => new Date(ap.expiryDate) > new Date());

  // Filter plans based on the selected audienceTab & billingCycle / category
  const viewerPlans = plans
    .filter(p => p.type !== 'adsPlan' && p.type !== 'community' && (p.category === 'viewer' || !p.category))
    .filter(p => p.billingCycle === selectedCycle)
    .filter(p => !p.name.includes('AVOD') && !p.name.includes('8.99€') && !p.name.includes('Yearly 59€'))
    .sort((a, b) => {
      if (a.order !== undefined && b.order !== undefined && a.order !== b.order) {
        return a.order - b.order;
      }
      return a.amount - b.amount;
    });

  const adPlans = plans
    .filter(p => p.type === 'adsPlan' || ['creator', 'smallBusiness', 'corporate'].includes(p.category))
    .filter(p => p.billingCycle === selectedCycle)
    .filter(p => {
      if (advertiserFilter === 'all') return true;
      if (advertiserFilter === 'creator') return p.category === 'creator' || p.name.toLowerCase().includes('creator') || p.name.toLowerCase().includes('launchpad') || p.name.toLowerCase().includes('orbit');
      if (advertiserFilter === 'smallBusiness') return p.category === 'smallBusiness' || p.name.toLowerCase().includes('spark') || p.name.toLowerCase().includes('nebula') || p.name.toLowerCase().includes('enterprise');
      if (advertiserFilter === 'corporate') return p.category === 'corporate' || p.name.toLowerCase().includes('horizon') || p.name.toLowerCase().includes('syndicate') || p.name.toLowerCase().includes('corporate');
      return true;
    })
    .sort((a, b) => {
      if (a.order !== undefined && b.order !== undefined && a.order !== b.order) {
        return a.order - b.order;
      }
      return a.amount - b.amount;
    });

  const activePlanList = audienceTab === 'viewers' ? viewerPlans : adPlans;

  return (
    <div className="plans-page">
      <div className="plans-ambient-bg"></div>
      
      <div className="plans-header-container animate-fade-in">
        <h1 className="plans-title">Membership & Advertising Plans</h1>
        <p className="plans-subtitle">
          {audienceTab === 'viewers' 
            ? 'Unlock cinematic space documentaries, sci-fi series, and 4K Ultra-HD streaming'
            : 'Targeted broadcast visibility, PR distribution, and high-impact sponsorship across iTV'}
        </p>

        {/* Primary Audience Segment Toggle: For Viewers vs For Advertisers & Partners */}
        <div className="audience-toggle-wrapper">
          <button 
            className={`audience-tab-btn ${audienceTab === 'viewers' ? 'active' : ''}`}
            onClick={() => setAudienceTab('viewers')}
          >
            <Tv size={18} />
            <span>For Viewers (Streaming)</span>
          </button>
          <button 
            className={`audience-tab-btn ${audienceTab === 'advertisers' ? 'active' : ''}`}
            onClick={() => setAudienceTab('advertisers')}
          >
            <Megaphone size={18} />
            <span>For Advertisers & Partners</span>
          </button>
        </div>

        {/* Secondary Sub-Toggles */}
        {audienceTab === 'viewers' ? (
          <div className="toggle-switch-wrapper">
            <div className="toggle-switch">
              <div className={`toggle-slider ${selectedCycle === 'Yearly' ? 'yearly' : ''}`}></div>
              <button 
                className={`toggle-btn ${selectedCycle === 'Monthly' ? 'active' : ''}`}
                onClick={() => setSelectedCycle('Monthly')}
              >
                Monthly
              </button>
              <button 
                className={`toggle-btn ${selectedCycle === 'Yearly' ? 'active' : ''}`}
                onClick={() => setSelectedCycle('Yearly')}
              >
                <span>Yearly</span>
                <span className="save-badge">Save 15%</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="advertiser-filter-pills">
            <button 
              className={`filter-pill ${advertiserFilter === 'all' ? 'active' : ''}`}
              onClick={() => setAdvertiserFilter('all')}
            >
              All Advertising Tiers
            </button>
            <button 
              className={`filter-pill ${advertiserFilter === 'creator' ? 'active' : ''}`}
              onClick={() => setAdvertiserFilter('creator')}
            >
              <Rocket size={14} /> Creators & Bloggers (€199 - €299)
            </button>
            <button 
              className={`filter-pill ${advertiserFilter === 'smallBusiness' ? 'active' : ''}`}
              onClick={() => setAdvertiserFilter('smallBusiness')}
            >
              <Building size={14} /> Small Business (€999 - €1,999)
            </button>
            <button 
              className={`filter-pill ${advertiserFilter === 'corporate' ? 'active' : ''}`}
              onClick={() => setAdvertiserFilter('corporate')}
            >
              <Globe2 size={14} /> Corporate & Title (€2,999 - €4,999)
            </button>
          </div>
        )}
      </div>

      {error && <div className="plans-error">{error}</div>}

      {/* Plans List */}
      <div className="plans-list-wrapper animate-fade-in" style={{ animationDelay: '0.1s' }}>
        {activePlanList.map((plan) => {
          const isActive = activeUserPlan?.planId === plan._id;
          const benefits = getPlanBenefits(plan);
          const isExpanded = !!expandedPlans[plan._id];
          const isAds = plan.type === 'adsPlan';
          const badgeText = getPlanBadge(plan);
          const tagline = getPlanTagline(plan);
          const ctaText = getPlanCTA(plan, isActive);
          const visibleBenefits = isExpanded ? benefits : benefits.slice(0, 3);
          
          return (
            <div key={plan._id} className={`plan-card-row ${isActive ? 'active-border' : ''} ${badgeText ? 'has-badge' : ''}`}>
              
              {/* Optional Top Right Badge */}
              {badgeText && (
                <div className={`plan-floating-badge ${badgeText.toLowerCase().includes('value') || badgeText.toLowerCase().includes('popular') ? 'badge-hot' : 'badge-gold'}`}>
                  {badgeText}
                </div>
              )}

              <div className="plan-card-top">
                <div className="plan-card-info-side">
                  <div className="plan-badge-wrapper">
                    {isAds ? (
                      <span className="plan-type-badge ads-badge">Commercial Advertising</span>
                    ) : (
                      <span className="plan-type-badge regular-badge">Streaming Membership</span>
                    )}
                    {plan.billingCycle === 'Yearly' && (
                      <span className="plan-type-badge annual-badge">Annual Plan</span>
                    )}
                  </div>

                  <h3 className="plan-name">{plan.name}</h3>
                  {tagline && <p className="plan-tagline">{tagline}</p>}
                  <p className="plan-tax-note">VAT/GST is added upon checkout (Customers in IT charged 20% tax).</p>
                </div>

                <div className="plan-card-price-side">
                  <div className="plan-price-block">
                    <span className="price-symbol">€</span>
                    <span className="price-value">{plan.amount}</span>
                    <span className="price-cycle">/ {plan.billingCycle === 'Yearly' ? 'Year' : 'Month'}</span>
                  </div>
                  
                  <button 
                    className={`plan-buy-btn ${isActive ? 'btn-active' : 'btn-select'}`}
                    onClick={() => handleSelectPlan(plan)}
                    disabled={isActive}
                  >
                    {ctaText}
                  </button>
                </div>
              </div>

              {/* Plan Benefits & Info */}
              {benefits && benefits.length > 0 && (
                <div className="plan-benefits-container">
                  <div className="plan-card-divider"></div>
                  
                  <div className="plan-benefits-header">
                    <Sparkles size={14} className="benefits-sparkle-icon" />
                    <span>Key Features & Presentation:</span>
                  </div>

                  <ul className="plan-benefits-list">
                    {visibleBenefits.map((benefitText, idx) => (
                      <li key={idx} className="plan-benefit-item">
                        <span className="benefit-check-circle">
                          <Check size={11} strokeWidth={3} />
                        </span>
                        <span className="benefit-text">{benefitText}</span>
                      </li>
                    ))}
                  </ul>

                  {benefits.length > 3 && (
                    <button 
                      type="button"
                      className="btn-toggle-benefits"
                      onClick={() => toggleExpand(plan._id)}
                    >
                      {isExpanded ? (
                        <>Show fewer features <ChevronUp size={14} /></>
                      ) : (
                        <>View all {benefits.length} features & terms <ChevronDown size={14} /></>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {activePlanList.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            <p>No plans found for this filter.</p>
          </div>
        )}
      </div>

      {/* Space Community Platform Banner on Plans Page */}
      <div className="community-plans-crosslink-banner animate-fade-in">
        <div className="crosslink-content">
          <div className="crosslink-badge">
            <Sparkles size={14} /> ITV Space Community
          </div>
          <h3>Looking for Space Community & Professional Networking?</h3>
          <p>
            Connect with aerospace pioneers, verify your professional standing, and access private direct voice & video calls starting at €1.99/mo.
          </p>
        </div>
        <a 
          href="https://community.interplanetary.tv/upgrade" 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-crosslink"
        >
          Explore Community Tiers →
        </a>
      </div>

      {/* Stripe Payment Modal */}
      {isModalOpen && selectedPlan && (
        <div className="modal-overlay animate-fade-in" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-panel animate-scale-up" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-wrap">
                <CreditCard className="modal-icon" size={24} />
                <h2>Complete Your Subscription</h2>
              </div>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-plan-summary">
              <div>
                <span className="summary-badge">{selectedPlan.type === 'adsPlan' ? 'Commercial Advertising' : 'Streaming Membership'}</span>
                <h3 className="summary-name">{selectedPlan.name}</h3>
                {selectedPlan.tagline && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>{selectedPlan.tagline}</p>}
              </div>
              <div className="summary-price-wrap">
                <span className="summary-price">€{selectedPlan.amount}</span>
                <span className="summary-cycle">/ {selectedPlan.billingCycle === 'Yearly' ? 'Year' : 'Month'}</span>
              </div>
            </div>

            {/* Mini preview of benefits in modal */}
            {getPlanBenefits(selectedPlan).length > 0 && (
              <div className="modal-benefits-preview">
                <div className="modal-benefits-title">Included Highlights:</div>
                <ul>
                  {getPlanBenefits(selectedPlan).slice(0, 3).map((b, idx) => (
                    <li key={idx}><Check size={12} color="#00c6ff" style={{ flexShrink: 0 }} /> <span>{b}</span></li>
                  ))}
                </ul>
              </div>
            )}

            <p className="modal-tax-notice">
              <Info size={14} />
              <span>VAT or GST is added upon checkout. (Customers in IT charged 20% tax).</span>
            </p>

            <form onSubmit={handlePaymentSubmit} className="payment-form">
              <div className="form-group">
                <label className="form-label">Card Details</label>
                <div ref={cardElementRef} className="stripe-card-element-container"></div>
              </div>

              {paymentError && (
                <div className="payment-error-alert animate-shake">
                  {paymentError}
                </div>
              )}

              <button 
                type="submit" 
                className="modal-submit-btn" 
                disabled={processing}
              >
                {processing ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Processing Securely...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    <span>Pay €{selectedPlan.amount} & Activate</span>
                  </>
                )}
              </button>
            </form>

            <div className="modal-security-note">
              <span>🔒 256-Bit Encrypted Payment powered by Stripe</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
