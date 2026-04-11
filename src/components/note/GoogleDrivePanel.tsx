'use client'

import { useState, useEffect, useCallback } from 'react'
import { useStore, type DriveFileInfo } from '@/store/useStore'

function getFileIcon(mimeType: string, isFolder: boolean) {
  if (isFolder) return '📁'
  if (mimeType.includes('pdf')) return '📄'
  if (mimeType.includes('word') || mimeType.includes('document')) return '📝'
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return '📊'
  if (mimeType.includes('presentation') || mimeType.includes('slides')) return '📑'
  if (mimeType.includes('image')) return '🖼️'
  if (mimeType.includes('markdown') || mimeType.includes('md')) return '📝'
  if (mimeType.includes('text')) return '📃'
  return '📎'
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default function GoogleDrivePanel() {
  const {
    googleDrivePanel,
    setGoogleDrivePanel,
    googleDriveConnected,
    setGoogleDriveConnected,
    googleDriveFiles,
    setGoogleDriveFiles,
    user,
    currentFolderId,
  } = useStore()

  const [files, setFiles] = useState<DriveFileInfo[]>([])
  const [currentPath, setCurrentPath] = useState<string>('root')
  const [pathStack, setPathStack] = useState<{ id: string; name: string }[]>([{ id: 'root', name: 'My Drive' }])
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState<string | null>(null)
  const [connecting, setConnecting] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const showMessage = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 4000)
  }, [])

  // Load files when folder changes
  const loadFiles = useCallback(async (folderId: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/google-drive/files?folderId=${folderId}`)
      if (!res.ok) throw new Error('Failed to fetch files')
      const data = await res.json()
      setFiles(data.files || [])
    } catch {
      showMessage('ไม่สามารถโหลดไฟล์จาก Google Drive ได้', 'error')
    } finally {
      setLoading(false)
    }
  }, [showMessage])

  // Initial load when panel opens and connected
  useEffect(() => {
    if (googleDrivePanel && googleDriveConnected) {
      loadFiles('root')
      setCurrentPath('root')
      setPathStack([{ id: 'root', name: 'My Drive' }])
    }
  }, [googleDrivePanel, googleDriveConnected, loadFiles])

  // Connect Google Drive
  const handleConnect = async () => {
    setConnecting(true)
    try {
      const res = await fetch('/api/google-drive/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id || 'anonymous' }),
      })
      if (!res.ok) throw new Error('Failed to connect')
      const data = await res.json()
      setGoogleDriveConnected(true)
      showMessage(data.message)
      loadFiles('root')
    } catch {
      showMessage('ไม่สามารถเชื่อมต่อ Google Drive ได้', 'error')
    } finally {
      setConnecting(false)
    }
  }

  // Disconnect Google Drive
  const handleDisconnect = async () => {
    try {
      const res = await fetch('/api/google-drive/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id || 'anonymous' }),
      })
      if (!res.ok) throw new Error('Failed to disconnect')
      const data = await res.json()
      setGoogleDriveConnected(false)
      setFiles([])
      setCurrentPath('root')
      setPathStack([{ id: 'root', name: 'My Drive' }])
      showMessage(data.message)
    } catch {
      showMessage('ไม่สามารถตัดการเชื่อมต่อได้', 'error')
    }
  }

  // Navigate into folder
  const handleFolderClick = (folder: DriveFileInfo) => {
    setCurrentPath(folder.id)
    setPathStack(prev => [...prev, { id: folder.id, name: folder.name }])
    loadFiles(folder.id)
  }

  // Navigate back
  const handleBack = (index: number) => {
    const newPath = pathStack.slice(0, index + 1)
    const targetFolder = newPath[newPath.length - 1]
    setPathStack(newPath)
    setCurrentPath(targetFolder.id)
    loadFiles(targetFolder.id)
  }

  // Import file as note
  const handleImport = async (file: DriveFileInfo) => {
    setImporting(file.id)
    try {
      const res = await fetch('/api/google-drive/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || null,
          fileId: file.id,
          folderId: currentFolderId || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Import failed')
      showMessage(data.message)
      // Dispatch event to refresh notes
      window.dispatchEvent(new CustomEvent('gdrive-import-success'))
    } catch (err) {
      showMessage(err instanceof Error ? err.message : 'ไม่สามารถนำเข้าไฟล์ได้', 'error')
    } finally {
      setImporting(null)
    }
  }

  if (!googleDrivePanel) return null

  // Sort: folders first, then files
  const sortedFiles = [...files].sort((a, b) => {
    if (a.isFolder && !b.isFolder) return -1
    if (!a.isFolder && b.isFolder) return 1
    return a.name.localeCompare(b.name, 'th')
  })

  return (
    <div className="modal-overlay" onClick={() => setGoogleDrivePanel(false)}>
      <div
        className="gdrive-panel"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="gdrive-header">
          <div className="gdrive-header-info">
            <div className="gdrive-header-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M7.71 3.5L1.15 15l3.43 6h14.84l3.43-6L16.29 3.5H7.71z" fill="#FFC107"/>
                <path d="M7.71 3.5L1.15 15h14.14L7.71 3.5z" fill="#FFD54F"/>
                <path d="M1.15 15l3.43 6h14.84l-3.43-6H1.15z" fill="#FFA000"/>
                <path d="M4.58 21l3.13-6H1.15l3.43 6z" fill="#FF6F00"/>
                <path d="M18.85 15l-3.43 6h7.14l-3.71-6z" fill="#FF8F00"/>
              </svg>
            </div>
            <div>
              <h2 className="gdrive-header-title">Google Drive</h2>
              <p className="gdrive-header-subtitle">เชื่อมต่อและจัดการไฟล์</p>
            </div>
          </div>
          <button className="gdrive-close-btn" onClick={() => setGoogleDrivePanel(false)}>
            ✕
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className={`gdrive-message gdrive-message-${message.type}`}>
            {message.type === 'success' ? '✅' : '⚠️'} {message.text}
          </div>
        )}

        {/* Connection Status */}
        {!googleDriveConnected ? (
          <div className="gdrive-connect-section">
            <div className="gdrive-connect-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <path d="M7.71 3.5L1.15 15l3.43 6h14.84l3.43-6L16.29 3.5H7.71z" fill="#E0E0E0"/>
                <path d="M12 8v8M8 12h8" stroke="#9E9E9E" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="gdrive-connect-info">
              <h3>เชื่อมต่อ Google Drive</h3>
              <p className="gdrive-connect-desc">
                เชื่อมต่อบัญชี Google Drive เพื่อนำเข้าไฟล์มาเป็นโน้ต 
                รองรับไฟล์ .txt .md และ .docx
              </p>
              <div className="gdrive-features">
                <div className="gdrive-feature-item">📥 นำเข้าไฟล์เป็นโน้ต</div>
                <div className="gdrive-feature-item">📁 เรียกดูโฟลเดอร์ย่อย</div>
                <div className="gdrive-feature-item">🔄 ซิงค์ข้อมูลอัตโนมัติ</div>
              </div>
            </div>
            <button
              className="btn btn-accent gdrive-connect-btn"
              onClick={handleConnect}
              disabled={connecting}
            >
              {connecting ? (
                <>
                  <span className="gdrive-spinner" /> กำลังเชื่อมต่อ...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M7.71 3.5L1.15 15l3.43 6h14.84l3.43-6L16.29 3.5H7.71z" fill="currentColor" opacity="0.8"/>
                  </svg>
                  เชื่อมต่อ Google Drive
                </>
              )}
            </button>
          </div>
        ) : (
          <>
            {/* Connected Toolbar */}
            <div className="gdrive-toolbar">
              <div className="gdrive-connected-badge">
                <span className="gdrive-connected-dot" />
                เชื่อมต่อแล้ว
              </div>
              <button
                className="btn gdrive-disconnect-btn"
                onClick={handleDisconnect}
              >
                ตัดการเชื่อมต่อ
              </button>
            </div>

            {/* Breadcrumb */}
            <div className="gdrive-breadcrumb">
              {pathStack.map((item, idx) => (
                <span key={item.id} style={{ display: 'contents' }}>
                  {idx > 0 && <span className="gdrive-breadcrumb-sep">›</span>}
                  <button
                    className={`gdrive-breadcrumb-item ${idx === pathStack.length - 1 ? 'current' : ''}`}
                    onClick={() => idx < pathStack.length - 1 && handleBack(idx)}
                    disabled={idx === pathStack.length - 1}
                  >
                    {idx === 0 ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M7.71 3.5L1.15 15l3.43 6h14.84l3.43-6L16.29 3.5H7.71z" fill="currentColor"/>
                      </svg>
                    ) : null}
                    {item.name}
                  </button>
                </span>
              ))}
            </div>

            {/* Files list */}
            <div className="gdrive-files-area">
              {loading ? (
                <div className="gdrive-loading">
                  <span className="gdrive-spinner-lg" />
                  <p>กำลังโหลดไฟล์...</p>
                </div>
              ) : sortedFiles.length === 0 ? (
                <div className="gdrive-empty">
                  <span className="gdrive-empty-icon">📂</span>
                  <p className="gdrive-empty-text">โฟลเดอร์นี้ว่างเปล่า</p>
                </div>
              ) : (
                <div className="gdrive-file-list">
                  {sortedFiles.map(file => (
                    <div
                      key={file.id}
                      className="gdrive-file-item"
                      onClick={() => file.isFolder ? handleFolderClick(file) : undefined}
                    >
                      <div className="gdrive-file-icon">
                        {getFileIcon(file.mimeType, file.isFolder)}
                      </div>
                      <div className="gdrive-file-info">
                        <div className="gdrive-file-name">{file.name}</div>
                        <div className="gdrive-file-meta">
                          {file.size && <span>{file.size}</span>}
                          <span>{formatDate(file.modifiedTime)}</span>
                        </div>
                      </div>
                      {!file.isFolder && (
                        <button
                          className={`btn gdrive-import-btn ${importing === file.id ? 'importing' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleImport(file)
                          }}
                          disabled={importing === file.id}
                        >
                          {importing === file.id ? (
                            <span className="gdrive-spinner-sm" />
                          ) : (
                            '📥 นำเข้า'
                          )}
                        </button>
                      )}
                      {file.isFolder && (
                        <span className="gdrive-folder-arrow">›</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer info */}
            <div className="gdrive-footer">
              <p>💡 ไฟล์ที่นำเข้าจะถูกเพิ่มลงในโฟลเดอร์ปัจจุบันของคุณ</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
