'use client'

import { useState, useEffect, useCallback } from 'react'
import { useStore, type GroupInfo, type GroupMemberInfo } from '@/store/useStore'

export default function GroupDetailPanel() {
  const { groupDetailId, setGroupDetailId, user, setSelectedGroupId } = useStore()

  if (!groupDetailId || !user) return null

  return (
    <GroupDetailInner
      groupId={groupDetailId}
      userId={user.id}
      onClose={() => {
        setGroupDetailId(null)
        setSelectedGroupId(null)
      }}
    />
  )
}

function GroupDetailInner({
  groupId,
  userId,
  onClose,
}: {
  groupId: string
  userId: string
  onClose: () => void
}) {
  const [group, setGroup] = useState<GroupInfo | null>(null)
  const [members, setMembers] = useState<GroupMemberInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'members' | 'settings'>('members')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')
  const [inviteLoading, setInviteLoading] = useState(false)
  const [inviteError, setInviteError] = useState('')
  const [inviteSuccess, setInviteSuccess] = useState('')
  const [leaveLoading, setLeaveLoading] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editIcon, setEditIcon] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  const fetchData = useCallback(async () => {
    try {
      const [groupRes, membersRes] = await Promise.all([
        fetch(`/api/groups/${groupId}`),
        fetch(`/api/groups/${groupId}/members`),
      ])
      const groupData = await groupRes.json()
      const membersData = await membersRes.json()
      setGroup(groupData)
      setMembers(Array.isArray(membersData) ? membersData : [])
      setEditName(groupData.name || '')
      setEditDesc(groupData.description || '')
      setEditIcon(groupData.icon || '👥')
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [groupId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    setInviteLoading(true)
    setInviteError('')
    setInviteSuccess('')

    try {
      const res = await fetch(`/api/groups/${groupId}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole,
          userId,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setInviteError(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      setInviteSuccess(`เชิญ ${data.user?.name || inviteEmail} เรียบร้อยแล้ว!`)
      setInviteEmail('')
      fetchData()
    } catch {
      setInviteError('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setInviteLoading(false)
    }
  }

  const handleRemoveMember = async (targetUserId: string, targetName: string) => {
    if (!confirm(`ต้องการลบ ${targetName} ออกจากกลุ่มหรือไม่?`)) return

    try {
      const res = await fetch(`/api/groups/${groupId}/members/${targetUserId}?operatorId=${userId}`, {
        method: 'DELETE',
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      fetchData()
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    }
  }

  const handleChangeRole = async (targetUserId: string, newRole: string, targetName: string) => {
    const roleName = newRole === 'admin' ? 'แอดมิน' : 'สมาชิก'
    if (!confirm(`เปลี่ยนบทบาท ${targetName} เป็น ${roleName}?`)) return

    try {
      const res = await fetch(`/api/groups/${groupId}/members/${targetUserId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole, operatorId: userId }),
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      fetchData()
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    }
  }

  const handleLeave = async () => {
    if (!confirm('ต้องการออกจากกลุ่มนี้หรือไม่?')) return
    setLeaveLoading(true)

    try {
      const res = await fetch(`/api/groups/${groupId}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      onClose()
      // Trigger refresh
      window.dispatchEvent(new CustomEvent('groups-refresh'))
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setLeaveLoading(false)
    }
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaveMsg('')

    try {
      const res = await fetch(`/api/groups/${groupId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          description: editDesc.trim(),
          icon: editIcon,
          userId,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setSaveMsg(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      setSaveMsg('✅ บันทึกเรียบร้อย')
      setGroup(prev => prev ? { ...prev, name: data.name, description: data.description, icon: data.icon } : null)
      setTimeout(() => setSaveMsg(''), 3000)
    } catch {
      setSaveMsg('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteGroup = async () => {
    if (!confirm('⚠️ ต้องการลบกลุ่มนี้หรือไม่? ข้อมูลทั้งหมดจะถูกลบถาวร!')) return

    try {
      const res = await fetch(`/api/groups/${groupId}?userId=${userId}`, { method: 'DELETE' })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      onClose()
      window.dispatchEvent(new CustomEvent('groups-refresh'))
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    }
  }

  if (loading) {
    return (
      <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="modal-content" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
          <p style={{ color: 'var(--note-text-secondary)' }}>กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="modal-content" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>😕</div>
          <p style={{ color: 'var(--note-text-secondary)' }}>ไม่พบกลุ่ม</p>
          <button className="btn" onClick={onClose} style={{ marginTop: '16px' }}>ปิด</button>
        </div>
      </div>
    )
  }

  const myRole = members.find(m => m.userId === userId)?.role || 'member'
  const isOwnerOrAdmin = myRole === 'owner' || myRole === 'admin'
  const isOwner = myRole === 'owner'

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content group-detail-panel">
        {/* Header */}
        <div className="group-detail-header">
          <div className="group-detail-title">
            <span style={{ fontSize: '32px' }}>{group.icon}</span>
            <div>
              <h3 className="modal-title" style={{ marginBottom: '2px' }}>{group.name}</h3>
              {group.description && (
                <p style={{ fontSize: '13px', color: 'var(--note-text-secondary)' }}>{group.description}</p>
              )}
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} style={{ fontSize: '18px' }}>✕</button>
        </div>

        {/* Stats */}
        <div className="group-detail-stats">
          <div className="group-stat">
            <span className="group-stat-value">{members.length}</span>
            <span className="group-stat-label">สมาชิก</span>
          </div>
          <div className="group-stat">
            <span className="group-stat-value">{group._count?.folders || 0}</span>
            <span className="group-stat-label">โฟลเดอร์</span>
          </div>
          <div className="group-stat">
            <span className="group-stat-value">{group._count?.notes || 0}</span>
            <span className="group-stat-label">โน้ต</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="group-tabs">
          <button
            className={`group-tab ${activeTab === 'members' ? 'active' : ''}`}
            onClick={() => setActiveTab('members')}
          >
            👥 สมาชิก
          </button>
          {(isOwner || isOwnerOrAdmin) && (
            <button
              className={`group-tab ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              ⚙️ ตั้งค่า
            </button>
          )}
        </div>

        {/* Members Tab */}
        {activeTab === 'members' && (
          <div className="group-tab-content">
            {/* Invite section */}
            {isOwnerOrAdmin && (
              <div className="group-invite-section">
                <h4 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '10px', color: 'var(--note-text)' }}>
                  📩 เชิญสมาชิกใหม่
                </h4>
                <form onSubmit={handleInvite} className="group-invite-form">
                  <input
                    className="modal-input"
                    type="email"
                    placeholder="กรอกอีเมลผู้ใช้..."
                    value={inviteEmail}
                    onChange={(e) => { setInviteEmail(e.target.value); setInviteError(''); setInviteSuccess('') }}
                    required
                    style={{ flex: 1, marginBottom: 0 }}
                  />
                  {isOwner && (
                    <select
                      className="modal-input"
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value)}
                      style={{ width: '100px', marginBottom: 0 }}
                    >
                      <option value="member">สมาชิก</option>
                      <option value="admin">แอดมิน</option>
                    </select>
                  )}
                  <button
                    type="submit"
                    className="btn btn-accent"
                    disabled={inviteLoading}
                    style={{ marginBottom: 0, flexShrink: 0 }}
                  >
                    {inviteLoading ? '...' : 'เชิญ'}
                  </button>
                </form>
                {inviteError && <div className="auth-error" style={{ marginTop: '8px' }}>{inviteError}</div>}
                {inviteSuccess && <div className="invite-success" style={{ marginTop: '8px' }}>{inviteSuccess}</div>}
              </div>
            )}

            {/* Member List */}
            <div className="group-members-list">
              {members.map(member => (
                <div key={member.id} className="group-member-item">
                  <div className="group-member-avatar">
                    {member.user.image ? (
                      <img src={member.user.image} alt="" className="user-dropdown-img" />
                    ) : (
                      <div className="user-avatar" style={{ width: '36px', height: '36px', fontSize: '14px' }}>
                        {member.user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="group-member-info">
                    <div className="group-member-name">
                      {member.user.name}
                      {member.userId === userId && (
                        <span style={{ fontSize: '11px', color: 'var(--note-text-secondary)', marginLeft: '6px' }}>(คุณ)</span>
                      )}
                    </div>
                    <div className="group-member-email">{member.user.email}</div>
                  </div>
                  <div className="group-member-actions">
                    <span className={`group-role-badge role-${member.role}`}>
                      {member.role === 'owner' ? '👑 เจ้าของ' : member.role === 'admin' ? '🛡️ แอดมิน' : '👤 สมาชิก'}
                    </span>
                    {isOwnerOrAdmin && member.userId !== userId && member.role !== 'owner' && (
                      <>
                        {isOwner && member.role !== 'admin' && (
                          <button
                            className="btn-icon"
                            title="เลื่อนเป็นแอดมิน"
                            onClick={() => handleChangeRole(member.userId, 'admin', member.user.name)}
                            style={{ fontSize: '14px' }}
                          >
                            🛡️
                          </button>
                        )}
                        {isOwner && member.role === 'admin' && (
                          <button
                            className="btn-icon"
                            title="ลดเป็นสมาชิก"
                            onClick={() => handleChangeRole(member.userId, 'member', member.user.name)}
                            style={{ fontSize: '14px' }}
                          >
                            👤
                          </button>
                        )}
                        <button
                          className="btn-icon"
                          title="ลบออกจากกลุ่ม"
                          onClick={() => handleRemoveMember(member.userId, member.user.name)}
                          style={{ fontSize: '14px' }}
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Leave group button */}
            {myRole !== 'owner' && (
              <div style={{ marginTop: '16px', textAlign: 'center' }}>
                <button
                  className="btn"
                  onClick={handleLeave}
                  disabled={leaveLoading}
                  style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}
                >
                  {leaveLoading ? '⏳ กำลังออก...' : '🚪 ออกจากกลุ่ม'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="group-tab-content">
            <form onSubmit={handleSaveSettings}>
              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">ชื่อกลุ่ม</label>
                <input
                  className="modal-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  maxLength={50}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">คำอธิบาย</label>
                <textarea
                  className="modal-input"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={3}
                  maxLength={200}
                  style={{ resize: 'vertical', fontFamily: "'Bai Jamjuree', sans-serif" }}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">ไอคอน</label>
                <input
                  className="modal-input"
                  value={editIcon}
                  onChange={(e) => setEditIcon(e.target.value)}
                  maxLength={4}
                  style={{ width: '80px', textAlign: 'center', fontSize: '24px' }}
                />
              </div>

              {saveMsg && (
                <div style={{ marginBottom: '12px', fontSize: '13px', color: saveMsg.startsWith('✅') ? '#22c55e' : '#ef4444' }}>
                  {saveMsg}
                </div>
              )}

              <div className="modal-actions">
                <button type="submit" className="btn btn-accent" disabled={saving}>
                  {saving ? '⏳ กำลังบันทึก...' : '💾 บันทึก'}
                </button>
              </div>
            </form>

            {/* Danger zone */}
            {isOwner && (
              <div className="group-danger-zone">
                <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#ef4444', marginBottom: '8px' }}>
                  ⚠️ โซนอันตราย
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--note-text-secondary)', marginBottom: '12px' }}>
                  การลบกลุ่มจะลบข้อมูลทั้งหมดรวมถึงโฟลเดอร์และโน้ตทั้งหมดในกลุ่ม
                </p>
                <button
                  className="btn"
                  onClick={handleDeleteGroup}
                  style={{ background: '#ef4444', color: '#fff', borderColor: '#ef4444' }}
                >
                  🗑️ ลบกลุ่มถาวร
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
