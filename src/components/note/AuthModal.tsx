'use client'

import { useState } from 'react'
import { useStore } from '@/store/useStore'

export default function AuthModal() {
  const { authModal, setAuthModal, setUser } = useStore()
  const [isLogin, setIsLogin] = useState(authModal === 'login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!authModal) return null

  const handleClose = () => {
    setAuthModal(null)
    setError('')
    setName('')
    setEmail('')
    setPassword('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register'
      const body = isLogin
        ? { email, password }
        : { name, email, password }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      setUser(data)
      handleClose()
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => {
    setIsLogin(!isLogin)
    setError('')
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && handleClose()}>
      <div className="modal-content auth-modal">
        <h3 className="modal-title">
          {isLogin ? '🔑 เข้าสู่ระบบ' : '✨ สมัครสมาชิก'}
        </h3>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              className="modal-input"
              type="text"
              placeholder="ชื่อของคุณ"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={!isLogin}
            />
          )}
          <input
            className="modal-input"
            type="email"
            placeholder="อีเมล"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="modal-input"
            type="password"
            placeholder="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <div className="modal-actions" style={{ marginTop: '20px' }}>
            <button type="button" className="btn" onClick={handleClose}>
              ยกเลิก
            </button>
            <button
              type="submit"
              className="btn btn-accent"
              disabled={loading}
              style={{ opacity: loading ? 0.7 : 1 }}
            >
              {loading ? '⏳ กำลังดำเนินการ...' : isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
            </button>
          </div>
        </form>

        <div className="auth-switch">
          {isLogin ? (
            <>
              ยังไม่มีบัญชี?{' '}
              <button className="auth-switch-btn" onClick={switchMode}>
                สมัครสมาชิก
              </button>
            </>
          ) : (
            <>
              มีบัญชีอยู่แล้ว?{' '}
              <button className="auth-switch-btn" onClick={switchMode}>
                เข้าสู่ระบบ
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
