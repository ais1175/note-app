'use client'

import { useRef } from 'react'
import { useStore } from '@/store/useStore'

export default function Modal() {
  const { modal, hideModal } = useStore()
  const inputRef = useRef<HTMLInputElement>(null)

  const getInitialValue = () => {
    if (modal.type === 'rename-folder') return modal.targetName || ''
    return ''
  }

  const handleSubmit = () => {
    const input = inputRef.current
    const value = input?.value || ''
    const event = new CustomEvent('modal-submit', {
      detail: {
        type: modal.type,
        targetId: modal.targetId,
        value,
      },
    })
    window.dispatchEvent(event)
    hideModal()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit()
    if (e.key === 'Escape') hideModal()
  }

  const handleInputRef = (el: HTMLInputElement | null) => {
    (inputRef as React.MutableRefObject<HTMLInputElement | null>).current = el
    if (el) el.focus()
  }

  const titles: Record<string, string> = {
    'create-folder': '📁 สร้างโฟลเดอร์ใหม่',
    'rename-folder': '✏️ เปลี่ยนชื่อโฟลเดอร์',
    'create-note': '📝 สร้างโน้ตใหม่',
    'confirm-delete': '🗑️ ยืนยันการลบ',
  }

  const placeholders: Record<string, string> = {
    'create-folder': 'ชื่อโฟลเดอร์...',
    'rename-folder': 'ชื่อโฟลเดอร์ใหม่...',
    'create-note': 'ชื่อโน้ต...',
  }

  if (!modal.visible) return null

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && hideModal()}>
      <div className="modal-content">
        <h3 className="modal-title">{titles[modal.type || ''] || ''}</h3>
        {modal.type !== 'confirm-delete' ? (
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            <input
              ref={handleInputRef}
              className="modal-input"
              key={modal.targetId + modal.type}
              defaultValue={getInitialValue()}
              onKeyDown={handleKeyDown}
              placeholder={placeholders[modal.type || ''] || ''}
            />
            <div className="modal-actions">
              <button type="button" className="btn" onClick={hideModal}>ยกเลิก</button>
              <button type="submit" className="btn btn-accent">
                {modal.type === 'create-folder' || modal.type === 'rename-folder' ? 'บันทึก' : 'สร้าง'}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <p style={{ fontSize: '14px', color: 'var(--note-text-secondary)', marginBottom: '16px' }}>
              คุณต้องการลบรายการนี้หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </p>
            <div className="modal-actions">
              <button className="btn" onClick={hideModal}>ยกเลิก</button>
              <button className="btn" style={{ background: '#ef4444', color: '#fff', borderColor: '#ef4444' }} onClick={handleSubmit}>
                ลบ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
