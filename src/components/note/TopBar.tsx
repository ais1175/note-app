'use client'

import { useStore } from '@/store/useStore'
import ThemeSelector from './ThemeSelector'
import UserProfile from './UserProfile'

interface TopBarProps {
  folderPath: { id: string | null; name: string }[]
  currentGroupName?: string
}

export default function TopBar({ folderPath, currentGroupName }: TopBarProps) {
  const { sidebarOpen, setSidebarOpen, setModal, currentFolderId, setMembershipPanel, setGroupPanelOpen, user, selectedGroupId } = useStore()

  return (
    <div className="top-bar">
      <button
        className="btn-icon mobile-menu-btn"
        onClick={() => setSidebarOpen(true)}
        title="เปิดเมนู"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="breadcrumb">
        {selectedGroupId && currentGroupName && (
          <>
            <span
              className="breadcrumb-item"
              onClick={() => useStore.getState().setSelectedGroupId(null)}
            >
              🏠 หน้าหลัก
            </span>
            <span className="breadcrumb-sep">/</span>
            <span
              className="breadcrumb-item"
              onClick={() => {
                useStore.getState().setCurrentFolderId(null)
              }}
            >
              {currentGroupName}
            </span>
            {folderPath.length > 1 && (
              <>
                {folderPath.slice(1).map((item, idx) => (
                  <span key={item.id || `sub-${idx}`} style={{ display: 'contents' }}>
                    <span className="breadcrumb-sep">/</span>
                    <span
                      className={`breadcrumb-item ${idx === folderPath.length - 2 ? 'current' : ''}`}
                      onClick={() => useStore.getState().setCurrentFolderId(item.id)}
                    >
                      {item.name}
                    </span>
                  </span>
                ))}
              </>
            )}
          </>
        )}
        {!selectedGroupId && folderPath.map((item, idx) => (
          <span key={item.id || 'root'} style={{ display: 'contents' }}>
            {idx > 0 && <span className="breadcrumb-sep">/</span>}
            <span
              className={`breadcrumb-item ${idx === folderPath.length - 1 ? 'current' : ''}`}
              onClick={() => useStore.getState().setCurrentFolderId(item.id)}
            >
              {item.name}
            </span>
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <button
          className="btn"
          onClick={() => {
            if (selectedGroupId) {
              // Use custom event for group note creation
              window.dispatchEvent(new CustomEvent('group-note-create', {
                detail: { folderId: currentFolderId },
              }))
            } else {
              setModal({
                visible: true,
                type: 'create-note',
                targetId: currentFolderId,
                targetName: null,
              })
            }
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span className="btn-label-mobile-hide">โน้ตใหม่</span>
        </button>

        {user && (
          <button
            className="btn"
            onClick={() => setGroupPanelOpen(true)}
            title="กลุ่ม"
          >
            👥 <span className="btn-label-mobile-hide">กลุ่ม</span>
          </button>
        )}

        {user && (
          <button
            className="btn btn-accent membership-topbar-btn"
            onClick={() => setMembershipPanel(true)}
            title="จัดการแพ็กเกจสมาชิก"
          >
            💎 <span className="btn-label-mobile-hide">แพ็กเกจ</span>
          </button>
        )}

        <button
          className="btn"
          onClick={() => useStore.getState().setGoogleDrivePanel(true)}
          title="Google Drive"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M7.71 3.5L1.15 15l3.43 6h14.84l3.43-6L16.29 3.5H7.71z" fill="#4285F4"/>
          </svg>
          <span className="btn-label-mobile-hide">Drive</span>
        </button>

        <ThemeSelector />
        <UserProfile />
      </div>
    </div>
  )
}
