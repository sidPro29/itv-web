import React, { useState, useEffect } from 'react';
import {
  Award,
  Briefcase,
  GraduationCap,
  MapPin,
  ExternalLink,
  Link as LinkIcon,
  Building,
  X,
  Sparkles
} from 'lucide-react';
import { ApiService } from '../api';

export default function Advisors() {
  const [advisors, setAdvisors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdvisor, setSelectedAdvisor] = useState(null);

  useEffect(() => {
    const fetchAdvisors = async () => {
      try {
        const data = await ApiService.getAdvisors();
        setAdvisors(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching advisors:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdvisors();
  }, []);

  const TOTAL_SLOTS = 12;
  const slotMap = new Map();
  const unassignedAdvisors = [];

  advisors.forEach((advisor) => {
    const pos = Number(advisor.advisorPosition);
    if (Number.isInteger(pos) && pos >= 1 && pos <= TOTAL_SLOTS && !slotMap.has(pos)) {
      slotMap.set(pos, advisor);
    } else {
      unassignedAdvisors.push(advisor);
    }
  });

  const renderAdvisorCard = (advisor, slotNumber) => (
    <div
      key={advisor._id}
      className="glass-panel"
      onClick={() => setSelectedAdvisor(advisor)}
      style={{
        position: 'relative',
        padding: '32px 24px',
        borderRadius: '22px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        cursor: 'pointer',
        borderTop: '3px solid #00f2fe',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 14px 36px rgba(0, 242, 254, 0.16)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      {slotNumber && (
        <span style={{
          position: 'absolute',
          top: '14px',
          left: '14px',
          padding: '4px 10px',
          borderRadius: '999px',
          background: 'rgba(0, 242, 254, 0.14)',
          border: '1px solid rgba(0, 242, 254, 0.4)',
          color: '#00f2fe',
          fontSize: '0.78rem',
          fontWeight: 800,
          letterSpacing: '0.03em'
        }}>
          #{slotNumber}
        </span>
      )}

      {/* Circular Photo */}
      <div style={{
        width: '112px',
        height: '112px',
        borderRadius: '50%',
        background: advisor.avatarUrl
          ? `url(${advisor.avatarUrl}) center/cover`
          : 'linear-gradient(135deg, #00f2fe, #7928ca)',
        border: '3px solid rgba(0, 242, 254, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2.4rem',
        fontWeight: 800,
        color: '#fff',
        marginBottom: '18px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)'
      }}>
        {!advisor.avatarUrl && (advisor.fullName ? advisor.fullName.charAt(0).toUpperCase() : 'A')}
      </div>

      {/* Name */}
      <h3 style={{
        fontSize: '1.22rem',
        fontWeight: 800,
        color: '#00f2fe',
        marginBottom: '6px',
        textDecoration: 'underline',
        textUnderlineOffset: '4px'
      }}>
        {advisor.fullName}
      </h3>

      {/* Designation / Company if present */}
      {advisor.businessDetails?.designation && (
        <p style={{ fontSize: '0.84rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' }}>
          {advisor.businessDetails.designation}
          {advisor.businessDetails.companyName ? ` • ${advisor.businessDetails.companyName}` : ''}
        </p>
      )}

      {advisor.location && (
        <span style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
          <MapPin size={12} /> {advisor.location}
        </span>
      )}

      {/* Full Bio */}
      <p style={{
        fontSize: '0.9rem',
        color: '#cbd5e0',
        lineHeight: 1.6,
        whiteSpace: 'pre-line',
        wordBreak: 'break-word',
        margin: '4px 0 18px 0'
      }}>
        {advisor.bio || 'Distinguished Advisor at Interplanetary Television.'}
      </p>

      <div style={{
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <span style={{
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#00f2fe',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px'
        }}>
          <Sparkles size={13} /> View Full Profile
        </span>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '7rem 24px 5rem' }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{
        padding: '44px 32px',
        borderRadius: '24px',
        marginBottom: '36px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(0, 122, 255, 0.14) 0%, rgba(121, 40, 202, 0.16) 100%)',
        border: '1px solid rgba(0, 242, 254, 0.25)'
      }}>
        <span style={{
          marginBottom: '12px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '5px 14px',
          borderRadius: '999px',
          background: 'rgba(255, 215, 0, 0.12)',
          border: '1px solid rgba(255, 215, 0, 0.35)',
          color: '#ffd700',
          fontSize: '0.78rem',
          fontWeight: 700,
          letterSpacing: '0.04em'
        }}>
          <Award size={14} /> Interplanetary TV Leadership
        </span>
        <h1 style={{ fontSize: '2.6rem', fontWeight: 800, margin: '8px 0 12px 0', color: '#fff' }}>
          Advisory Board
        </h1>
        <p style={{ color: '#94a3b8', maxWidth: '700px', margin: '0 auto', fontSize: '1.02rem', lineHeight: 1.6 }}>
          Meet the distinguished astronauts, aerospace scientists, industry pioneers, and space leaders guiding Interplanetary Television & Space Community.
        </p>
      </div>

      {/* Advisors 12 Fixed Slots Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8' }}>
          Loading Advisory Board...
        </div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '24px'
          }}>
            {Array.from({ length: TOTAL_SLOTS }, (_, idx) => idx + 1).map((slotNumber) => {
              const advisor = slotMap.get(slotNumber);
              if (advisor) {
                return renderAdvisorCard(advisor, slotNumber);
              }
              return (
                <div
                  key={`open-slot-${slotNumber}`}
                  className="glass-panel"
                  style={{
                    position: 'relative',
                    padding: '32px 24px',
                    borderRadius: '22px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    minHeight: '320px',
                    border: '1px dashed rgba(0, 242, 254, 0.25)',
                    background: 'rgba(255, 255, 255, 0.02)'
                  }}
                >
                  <span style={{
                    position: 'absolute',
                    top: '14px',
                    left: '14px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    color: '#94a3b8',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    letterSpacing: '0.03em'
                  }}>
                    #{slotNumber}
                  </span>

                  <div style={{
                    width: '84px',
                    height: '84px',
                    borderRadius: '50%',
                    border: '2px dashed rgba(0, 242, 254, 0.35)',
                    background: 'rgba(0, 242, 254, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 800,
                    color: 'rgba(0, 242, 254, 0.6)',
                    marginBottom: '16px'
                  }}>
                    {slotNumber}
                  </div>

                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' }}>
                    Open Advisory Seat
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.5, maxWidth: '220px' }}>
                    Position #{slotNumber} on the Interplanetary Advisory Board
                  </p>
                </div>
              );
            })}
          </div>

          {unassignedAdvisors.length > 0 && (
            <div style={{ marginTop: '48px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>
                  Additional Advisors
                </h2>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '24px'
              }}>
                {unassignedAdvisors.map((advisor) => renderAdvisorCard(advisor, null))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Public Advisor Detail Modal */}
      {selectedAdvisor && (
        <div
          onClick={() => setSelectedAdvisor(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 4, 12, 0.82)',
            backdropFilter: 'blur(14px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 9999
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel"
            style={{
              maxWidth: '680px',
              width: '100%',
              maxHeight: '88vh',
              overflowY: 'auto',
              borderRadius: '24px',
              padding: '32px',
              position: 'relative',
              background: 'rgba(12, 16, 28, 0.96)',
              border: '1px solid rgba(0, 242, 254, 0.25)'
            }}
          >
            <button
              onClick={() => setSelectedAdvisor(null)}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <div style={{
                width: '88px',
                height: '88px',
                borderRadius: '50%',
                background: selectedAdvisor.avatarUrl
                  ? `url(${selectedAdvisor.avatarUrl}) center/cover`
                  : 'linear-gradient(135deg, #00f2fe, #7928ca)',
                border: '3px solid rgba(0, 242, 254, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                fontWeight: 800,
                color: '#fff',
                flexShrink: 0
              }}>
                {!selectedAdvisor.avatarUrl && (selectedAdvisor.fullName?.charAt(0).toUpperCase() || 'A')}
              </div>
              <div>
                <span style={{
                  display: 'inline-block',
                  marginBottom: '6px',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  background: 'rgba(255, 215, 0, 0.12)',
                  border: '1px solid rgba(255, 215, 0, 0.35)',
                  color: '#ffd700',
                  fontSize: '0.72rem',
                  fontWeight: 700
                }}>
                  ADVISORY BOARD
                </span>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0', color: '#fff' }}>{selectedAdvisor.fullName}</h2>
                {selectedAdvisor.location && (
                  <p style={{ color: '#94a3b8', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '5px', margin: 0 }}>
                    <MapPin size={14} /> {selectedAdvisor.location}
                  </p>
                )}
              </div>
            </div>

            {selectedAdvisor.bio && (
              <p style={{ color: '#e2e8f0', fontSize: '0.96rem', lineHeight: 1.65, whiteSpace: 'pre-line', marginBottom: '20px' }}>
                {selectedAdvisor.bio}
              </p>
            )}

            {selectedAdvisor.businessDetails?.companyName && (
              <div style={{ marginBottom: '18px', padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', color: '#fff' }}>
                  <Building size={16} color="#ffd700" /> Affiliation
                </h4>
                <p style={{ margin: 0, color: '#cbd5e0', fontSize: '0.9rem' }}>
                  <b>{selectedAdvisor.businessDetails.designation || 'Advisor'}</b> — {selectedAdvisor.businessDetails.companyName}
                </p>
              </div>
            )}

            {selectedAdvisor.workExperience?.length > 0 && (
              <div style={{ marginBottom: '18px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px', color: '#fff' }}>
                  <Briefcase size={16} color="#00f2fe" /> Experience
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {selectedAdvisor.workExperience.map((w, i) => (
                    <div key={i} style={{ borderLeft: '2px solid #00f2fe', paddingLeft: '12px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#fff' }}>{w.role}</div>
                      <div style={{ color: '#00f2fe', fontSize: '0.84rem' }}>{w.company}</div>
                      {(w.startDate || w.endDate) && (
                        <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>{w.startDate} - {w.endDate || 'Present'}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedAdvisor.education?.length > 0 && (
              <div style={{ marginBottom: '18px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px', color: '#fff' }}>
                  <GraduationCap size={16} color="#a78bfa" /> Education
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedAdvisor.education.map((e, i) => (
                    <div key={i} style={{ borderLeft: '2px solid #a78bfa', paddingLeft: '12px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#fff' }}>{e.degree}</div>
                      <div style={{ color: '#cbd5e0', fontSize: '0.84rem' }}>{e.institution}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedAdvisor.skills?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                {selectedAdvisor.skills.map((s, i) => (
                  <span key={i} style={{ background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.3)', color: '#00f2fe', padding: '4px 12px', borderRadius: '16px', fontSize: '0.8rem', fontWeight: 600 }}>
                    {s}
                  </span>
                ))}
              </div>
            )}

            {(selectedAdvisor.linkedinUrl || selectedAdvisor.additionalLinks?.length > 0) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {selectedAdvisor.linkedinUrl && (
                  <a
                    href={selectedAdvisor.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.16)',
                      color: '#00f2fe',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      textDecoration: 'none'
                    }}
                  >
                    <LinkIcon size={14} /> LinkedIn <ExternalLink size={12} />
                  </a>
                )}
                {selectedAdvisor.additionalLinks?.map((l, i) => l.url && (
                  <a
                    key={i}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.16)',
                      color: '#00f2fe',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      textDecoration: 'none'
                    }}
                  >
                    <LinkIcon size={14} /> {l.label || 'Website'} <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
