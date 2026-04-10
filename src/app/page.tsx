'use client'

import { useEffect, useState, useCallback } from 'react'
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useStore } from '@/store/useStore'
import Sidebar from '@/components/note/Sidebar'
import TopBar from '@/components/note/TopBar'
import NoteCard from '@/components/note/NoteCard'
import FolderGrid from '@/components/note/FolderGrid'
import ContextMenu from '@/components/note/ContextMenu'
import Modal from '@/components/note/Modal'
import AuthModal from '@/components/note/AuthModal'
import MembershipPanel from '@/components/note/MembershipPanel'

// Types
interface Folder {
  id: string
  name: string
  parentId: string | null
  order: number
  children?: Folder[]
}

interface Note {
  id: string
  title: string
  content: string
  pinned: boolean
  folderId: string | null
  createdAt: string
  updatedAt: string
}

// Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5000,
      refetchOnWindowFocus: false,
    },
  },
})

// API functions
async function fetchFolders(userId: string | null): Promise<Folder[]> {
  const params = userId ? `?userId=${userId}` : ''
  const res = await fetch(`/api/folders${params}`)
  if (!res.ok) throw new Error('Failed to fetch folders')
  return res.json()
}

async function fetchNotes(folderId: string | null, userId: string | null): Promise<Note[]> {
  const p = new URLSearchParams()
  if (folderId) p.set('folderId', folderId)
  if (userId) p.set('userId', userId)
  const params = p.toString()
  const res = await fetch(`/api/notes${params ? `?${params}` : ''}`)
  if (!res.ok) throw new Error('Failed to fetch notes')
  return res.json()
}

async function createFolder(data: { name: string; parentId?: string; userId?: string }): Promise<Folder> {
  const res = await fetch('/api/folders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Failed to create folder')
  }
  return res.json()
}

async function updateFolder(id: string, data: { name?: string }): Promise<Folder> {
  const res = await fetch(`/api/folders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update folder')
  return res.json()
}

async function deleteFolder(id: string): Promise<void> {
  const res = await fetch(`/api/folders/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete folder')
}

async function createNote(data: { title?: string; content?: string; folderId?: string; userId?: string }): Promise<Note> {
  const res = await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Failed to create note')
  }
  return res.json()
}

async function updateNote(id: string, data: Partial<Note>): Promise<Note> {
  const res = await fetch(`/api/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update note')
  return res.json()
}

async function deleteNote(id: string): Promise<void> {
  const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete note')
}

// Helper: Build tree from flat folder list
function buildFolderTree(folders: Folder[]): Folder[] {
  const map = new Map<string, Folder>()
  folders.forEach(f => map.set(f.id, { ...f, children: [] }))
  const root: Folder[] = []
  map.forEach(f => {
    if (f.parentId && map.has(f.parentId)) {
      map.get(f.parentId)!.children!.push(f)
    } else {
      root.push(f)
    }
  })
  return root
}

// Helper: Get breadcrumb path
function getFolderPath(folders: Folder[], targetId: string | null): { id: string | null; name: string }[] {
  const path: { id: string | null; name: string }[] = [{ id: null, name: '🏠 หน้าหลัก' }]
  if (!targetId) return path

  const map = new Map<string, Folder>()
  folders.forEach(f => map.set(f.id, f))

  const chain: string[] = []
  let current = targetId
  while (current && map.has(current)) {
    chain.unshift(current)
    current = map.get(current)!.parentId || ''
  }

  chain.forEach(id => {
    const f = map.get(id)
    if (f) path.push({ id: f.id, name: f.name })
  })

  return path
}

// Toast notification
function Toast({ message, type }: { message: string; type: 'error' | 'success' | 'info' }) {
  return (
    <div className={`toast toast-${type}`}>
      {type === 'error' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️'} {message}
    </div>
  )
}

// Main App Content
function AppContent() {
  const {
    currentFolderId,
    sidebarWidth,
    theme,
    modal,
    user,
    setSidebarWidth,
    setMembershipPanel,
  } = useStore()

  const [mounted, setMounted] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' | 'info' } | null>(null)

  // Show toast
  const showToast = useCallback((message: string, type: 'error' | 'success' | 'info' = 'info') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  // Load from localStorage after mount
  useEffect(() => {
    const loadSettings = () => {
      setMounted(true)
      try {
        const storedTheme = localStorage.getItem('note-theme')
        if (storedTheme) {
          useStore.getState().setTheme(JSON.parse(storedTheme))
        }
        const storedWidth = localStorage.getItem('note-sidebar-width')
        if (storedWidth) {
          setSidebarWidth(JSON.parse(storedWidth))
        }
        const storedUser = localStorage.getItem('note-user')
        if (storedUser) {
          useStore.getState().setUser(JSON.parse(storedUser))
        }
      } catch {}
    }
    loadSettings()
  }, [setSidebarWidth])

  const queryClient = useQueryClient()

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Queries
  const { data: folders = [], isLoading: foldersLoading } = useQuery({
    queryKey: ['folders', user?.id],
    queryFn: () => fetchFolders(user?.id || null),
  })

  const { data: notes = [], isLoading: notesLoading } = useQuery({
    queryKey: ['notes', currentFolderId, user?.id],
    queryFn: () => fetchNotes(currentFolderId, user?.id || null),
  })

  // Mutations
  const createFolderMutation = useMutation({
    mutationFn: (data: { name: string; parentId?: string }) =>
      createFolder({ ...data, userId: user?.id || undefined }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['folders'] }),
    onError: (err) => showToast(err.message, 'error'),
  })

  const updateFolderMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => updateFolder(id, { name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['folders'] }),
    onError: (err) => showToast(err.message, 'error'),
  })

  const deleteFolderMutation = useMutation({
    mutationFn: deleteFolder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] })
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      if (currentFolderId) {
        useStore.getState().setCurrentFolderId(null)
      }
    },
  })

  const createNoteMutation = useMutation({
    mutationFn: (data: { title?: string; content?: string; folderId?: string }) =>
      createNote({ ...data, userId: user?.id || undefined }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notes'] }),
    onError: (err) => {
      showToast(err.message, 'error')
      // If it's a limit error, open membership panel
      if (err.message.includes('อัปเกรด')) {
        setMembershipPanel(true)
      }
    },
  })

  const updateNoteMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<Note>) => updateNote(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notes'] }),
  })

  const deleteNoteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notes'] }),
  })

  // Modal submit handler
  const handleModalSubmit = useCallback((e: Event) => {
    const detail = (e as CustomEvent).detail
    const { type, targetId, value } = detail

    switch (type) {
      case 'create-folder':
        createFolderMutation.mutate({ name: value, parentId: targetId || undefined })
        break
      case 'rename-folder':
        if (targetId) updateFolderMutation.mutate({ id: targetId, name: value })
        break
      case 'create-note':
        createNoteMutation.mutate({
          title: value || undefined,
          folderId: targetId || undefined,
        })
        break
      case 'confirm-delete':
        if (targetId) {
          const folder = folders.find(f => f.id === targetId)
          if (folder) {
            deleteFolderMutation.mutate(targetId)
          } else {
            deleteNoteMutation.mutate(targetId)
          }
        }
        break
    }
  }, [folders, createFolderMutation, updateFolderMutation, deleteFolderMutation, createNoteMutation, deleteNoteMutation])

  useEffect(() => {
    window.addEventListener('modal-submit', handleModalSubmit)
    return () => window.removeEventListener('modal-submit', handleModalSubmit)
  }, [handleModalSubmit])

  // Context menu handler
  const handleSidebarContextMenu = useCallback((e: React.MouseEvent, type: 'folder' | 'root', id: string | null) => {
    const store = useStore.getState()
    if (type === 'folder' && id) {
      const folder = folders.find(f => f.id === id)
      store.setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'folder',
        targetId: id,
      })
      if (folder) {
        store.setModal({ visible: false, type: 'rename-folder', targetId: id, targetName: folder.name })
      }
    } else {
      store.setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'root',
        targetId: null,
      })
    }
  }, [folders])

  // Build tree and path
  const folderTree = buildFolderTree(folders)
  const folderPath = getFolderPath(folders, currentFolderId)
  const currentFolders = currentFolderId
    ? (folders.find(f => f.id === currentFolderId)?.children || [])
    : folderTree

  // Sort notes: pinned first
  const sortedNotes = [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return (a as unknown as { order: number }).order - (b as unknown as { order: number }).order
  })

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        folders={folderTree}
        onContextMenu={handleSidebarContextMenu}
      />
      <ContextMenu />
      {modal.visible && <Modal />}
      <AuthModal />
      <MembershipPanel />

      {/* Toast notifications */}
      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999 }}>
          <Toast message={toast.message} type={toast.type} />
        </div>
      )}

      <main
        className="main-content"
        style={{
          marginLeft: sidebarWidth,
          flex: 1,
          minWidth: 0,
        }}
      >
        <TopBar folderPath={folderPath} />

        <div style={{ flex: 1 }}>
          {/* Logged-out banner */}
          {!user && (
            <div className="welcome-banner">
              <div className="welcome-banner-content">
                <div className="welcome-banner-text">
                  <h2>📝 Note App — แอปจดโน้ตออนไลน์</h2>
                  <p>เข้าสู่ระบบเพื่อบันทึกโน้ตของคุณ หรือใช้งานแบบฟรีได้เลย!</p>
                </div>
                <div className="welcome-banner-actions">
                  <button className="btn btn-accent" onClick={() => useStore.getState().setAuthModal('login')}>
                    เข้าสู่ระบบ
                  </button>
                  <button className="btn" onClick={() => useStore.getState().setMembershipPanel(true)}>
                    💎 ดูแพ็กเกจ
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Upgrade CTA for free users */}
          {user && user.membership?.tier === 'free' && (
            <div className="upgrade-cta" onClick={() => setMembershipPanel(true)}>
              <span className="upgrade-cta-text">💡 อยากมีโฟลเดอร์และโน้ตมากขึ้น? อัปเกรดเป็น <strong>โปร</strong> เริ่มต้นเพียง ฿99/เดือน</span>
              <span className="upgrade-cta-arrow">→</span>
            </div>
          )}

          {currentFolders.length > 0 && (
            <div style={{ padding: '20px 20px 0' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--note-text-secondary)', marginBottom: '12px' }}>
                📂 โฟลเดอร์
              </h3>
              <FolderGrid
                folders={currentFolders}
                onNavigate={(id) => useStore.getState().setCurrentFolderId(id)}
                onRename={(id, name) => updateFolderMutation.mutate({ id, name })}
                onDelete={(id) => deleteFolderMutation.mutate(id)}
              />
            </div>
          )}

          {currentFolders.length > 0 && sortedNotes.length > 0 && (
            <div style={{ padding: '8px 20px 0' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--note-text-secondary)', marginBottom: '12px' }}>
                📝 โน้ต
              </h3>
            </div>
          )}

          {sortedNotes.length > 0 ? (
            <div className="notes-grid">
              {sortedNotes.map(note => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onUpdate={(id, data) => updateNoteMutation.mutate({ id, ...data })}
                  onDelete={(id) => deleteNoteMutation.mutate(id)}
                />
              ))}
            </div>
          ) : currentFolders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-emoji">📝</div>
              <div className="empty-text">ยังไม่มีโน้ต</div>
              <div className="empty-hint">
                {user ? 'กดปุ่ม &quot;โน้ตใหม่&quot; เพื่อเริ่มต้นเขียน' : 'เข้าสู่ระบบเพื่อเริ่มต้นจดโน้ต'}
              </div>
            </div>
          ) : null}

          {foldersLoading || notesLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', color: 'var(--note-text-secondary)' }}>
              กำลังโหลด...
            </div>
          ) : null}
        </div>

        <footer className="note-footer">
          <div>© 2025 Note App — แอปจดโน้ตออนไลน์</div>
          <div style={{ marginTop: '4px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <a href="#">เกี่ยวกับเรา</a>
            <a href="#">นโยบายความเป็นส่วนตัว</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setMembershipPanel(true) }}>แพ็กเกจสมาชิก</a>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  )
}
