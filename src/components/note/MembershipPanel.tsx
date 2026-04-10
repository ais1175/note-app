'use client'

import { useEffect, useState, useCallback } from 'react'
import { useStore, type MembershipInfo, type MembershipTier } from '@/store/useStore'

const PLANS: {
  tier: MembershipTier
  name: string
  emoji: string
  price: string
  period: string
  features: string[]
  highlight: boolean
}[] = [
  {
    tier: 'free',
    name: 'ฟรี',
    emoji: '🌱',
    price: '0',
    period: 'ตลอดไป',
    features: [
      'โฟลเดอร์สูงสุด 5 โฟลเดอร์',
      'โน้ตสูงสุด 20 โน้ต',
      'ขนาดเนื้อหา 500 ตัวอักษร',
      'ธีมมาตรฐาน',
    ],
    highlight: false,
  },
  {
    tier: 'pro',
    name: 'โปร',
    emoji: '⚡',
    price: '99',
    period: '/เดือน',
    features: [
      'โฟลเดอร์สูงสุด 50 โฟลเดอร์',
      'โน้ตสูงสุด 200 โน้ต',
      'ขนาดเนื้อหา 5,000 ตัวอักษร',
      'ธีมทั้งหมด 7 ธีม',
      'ปักหมุดโน้ตไม่จำกัด',
      'วอลเปเปอร์พิเศษ',
    ],
    highlight: true,
  },
  {
    tier: 'premium',
    name: 'พรีเมียม',
    emoji: '👑',
    price: '199',
    period: '/เดือน',
    features: [
      'โฟลเดอร์และโน้ตไม่จำกัด',
      'ขนาดเนื้อหา 50,000 ตัวอักษร',
      'ธีมทั้งหมด + ธีมพิเศษ',
      'ส่งออกโน้ตเป็น PDF/Markdown',
      'ประวัติการย้อนกลับ',
      'สนับสนุนลำดับความสำคัญ',
      'ไม่มีโฆษณา',
    ],
    highlight: false,
  },
]

export default function MembershipPanel() {
  const { membershipPanel, setMembershipPanel, user, setUser } = useStore()
  const [membershipInfo, setMembershipInfo] = useState<MembershipInfo | null>(null)
  const [upgrading, setUpgrading] = useState<string | null>(null)

  const fetchMembership = useCallback(async () => {
    if (!user?.id) return
    try {
      const res = await fetch(`/api/membership?userId=${user.id}`)
      if (res.ok) {
        const data = await res.json()
        setMembershipInfo(data)
      }
    } catch {
      // silently fail
    }
  }, [user?.id])

  useEffect(() => {
    if (membershipPanel && user?.id) {
      fetchMembership()
    }
  }, [membershipPanel, user?.id, fetchMembership])

  if (!membershipPanel) return null

  const handleUpgrade = async (tier: MembershipTier) => {
    if (!user?.id) return
    if (tier === membershipInfo?.tier) return

    setUpgrading(tier)
    try {
      const res = await fetch('/api/membership', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, tier }),
      })
      if (res.ok) {
        // Refresh user data
        const userRes = await fetch(`/api/auth/me?userId=${user.id}`)
        if (userRes.ok) {
          const userData = await userRes.json()
          setUser(userData)
        }
        fetchMembership()
      }
    } catch {
      // silently fail
    } finally {
      setUpgrading(null)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setMembershipPanel(false)}>
      <div className="membership-panel">
        <div className="membership-header">
          <h2 className="membership-title">💎 แพ็กเกจสมาชิก</h2>
          <p className="membership-subtitle">เลือกแพ็กเกจที่เหมาะกับคุณ</p>
          {membershipInfo && (
            <div className="current-tier-badge">
              แพ็กเกจปัจจุบัน: <strong>{PLANS.find(p => p.tier === membershipInfo.tier)?.name}</strong>
            </div>
          )}
        </div>

        <div className="plans-grid">
          {PLANS.map((plan) => {
            const isCurrentTier = membershipInfo?.tier === plan.tier
            const isHigher = plan.tier === 'pro' && membershipInfo?.tier === 'free'
              || plan.tier === 'premium' && (membershipInfo?.tier === 'free' || membershipInfo?.tier === 'pro')

            return (
              <div
                key={plan.tier}
                className={`plan-card ${plan.highlight ? 'highlight' : ''} ${isCurrentTier ? 'current' : ''}`}
              >
                {plan.highlight && <div className="plan-badge">ยอดนิยม</div>}
                <div className="plan-emoji">{plan.emoji}</div>
                <div className="plan-name">{plan.name}</div>
                <div className="plan-price">
                  <span className="plan-amount">฿{plan.price}</span>
                  {plan.price !== '0' && <span className="plan-period">{plan.period}</span>}
                </div>
                <ul className="plan-features">
                  {plan.features.map((f, i) => (
                    <li key={i}>
                      <span className="plan-check">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`plan-btn ${plan.highlight ? 'btn-accent' : ''} ${isCurrentTier ? 'current-btn' : ''}`}
                  disabled={isCurrentTier || !user || upgrading === plan.tier}
                  onClick={() => isHigher && handleUpgrade(plan.tier)}
                >
                  {isCurrentTier ? '✓ แพ็กเกจปัจจุบัน' : !user ? 'เข้าสู่ระบบก่อน' : upgrading === plan.tier ? '⏳ กำลังดำเนินการ...' : 'เลือกแพ็กเกจ'}
                </button>
              </div>
            )
          })}
        </div>

        {membershipInfo && membershipInfo.tier !== 'free' && (
          <div className="membership-usage">
            <h4 className="usage-title">📊 การใช้งานปัจจุบัน</h4>
            <div className="usage-bars">
              <div className="usage-item">
                <div className="usage-label">
                  <span>📁 โฟลเดอร์</span>
                  <span>{membershipInfo.usage.folders}/{membershipInfo.limits.maxFolders}</span>
                </div>
                <div className="usage-bar">
                  <div
                    className="usage-bar-fill"
                    style={{
                      width: `${Math.min(membershipInfo.usage.folderPercent, 100)}%`,
                    }}
                  />
                </div>
              </div>
              <div className="usage-item">
                <div className="usage-label">
                  <span>📝 โน้ต</span>
                  <span>{membershipInfo.usage.notes}/{membershipInfo.limits.maxNotes === 999 ? '∞' : membershipInfo.limits.maxNotes}</span>
                </div>
                <div className="usage-bar">
                  <div
                    className="usage-bar-fill"
                    style={{
                      width: `${Math.min(membershipInfo.usage.notePercent, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {membershipInfo?.expiresAt && (
          <div className="membership-expiry">
            แพ็กเกจหมดอายุ: {new Date(membershipInfo.expiresAt).toLocaleDateString('th-TH', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </div>
        )}
      </div>
    </div>
  )
}
