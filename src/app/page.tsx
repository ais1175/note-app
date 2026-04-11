'use client'

import { useEffect, useState, useCallback } from 'react'
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useStore, type GroupInfo } from '@/store/useStore'
import Sidebar from '@/components/note/Sidebar'
import TopBar from '@/components/note/TopBar'
import NoteCard from '@/components/note/NoteCard'
import FolderGrid from '@/components/note/FolderGrid'
import ContextMenu from '@/components/note/ContextMenu'
import Modal from '@/components/note/Modal'
import AuthModal from '@/components/note/AuthModal'
import MembershipPanel from '@/components/note/MembershipPanel'
import GroupPanel from '@/components/note/GroupPanel'
import GroupDetailPanel from '@/components/note/GroupDetailPanel'
import GoogleDrivePanel from '@/components/note/GoogleDrivePanel'

// Types
interface Folder {
  id: string
  name: string
  parentId: string | null
  order: number
  children?: Folder[]
}

interface GroupFolder {
  id: string
  name: string
  parentId: string | null
  order: number
  groupId: string
  children?: GroupFolder[]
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

interface GroupNote {
  id: string
  title: string
  content: string
  pinned: boolean
  folderId: string | null
  groupId: string
  createdById: string
  createdAt: string
  updatedAt: string
  createdBy: { id: string; name: string; image?: string | null }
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

// API functions - Personal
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

// API functions - Groups
async function fetchGroups(userId: string): Promise<GroupInfo[]> {
  const res = await fetch(`/api/groups?userId=${userId}`)
  if (!res.ok) throw new Error('Failed to fetch groups')
  return res.json()
}

async function fetchGroupFolders(groupId: string, userId: string): Promise<GroupFolder[]> {
  const res = await fetch(`/api/groups/${groupId}/folders?userId=${userId}`)
  if (!res.ok) throw new Error('Failed to fetch group folders')
  return res.json()
}

async function fetchGroupNotes(groupId: string, folderId: string | null): Promise<GroupNote[]> {
  const p = new URLSearchParams()
  if (folderId) p.set('folderId', folderId)
  const res = await fetch(`/api/groups/${groupId}/notes${p.toString() ? `?${p.toString()}` : ''}`)
  if (!res.ok) throw new Error('Failed to fetch group notes')
  return res.json()
}

async function createGroupFolder(data: { name: string; parentId?: string; groupId: string; userId: string }): Promise<GroupFolder> {
  const res = await fetch(`/api/groups/${data.groupId}/folders`, {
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

async function updateGroupFolder(groupId: string, folderId: string, data: { name: string; userId: string }): Promise<GroupFolder> {
  const res = await fetch(`/api/groups/${groupId}/folders/${folderId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update folder')
  return res.json()
}

async function deleteGroupFolder(groupId: string, folderId: string, userId: string): Promise<void> {
  const res = await fetch(`/api/groups/${groupId}/folders/${folderId}?userId=${userId}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete folder')
}

async function createGroupNote(data: { title?: string; content?: string; folderId?: string; groupId: string; userId: string }): Promise<GroupNote> {
  const res = await fetch(`/api/groups/${data.groupId}/notes`, {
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

async function updateGroupNote(groupId: string, noteId: string, data: Partial<GroupNote> & { userId: string }): Promise<GroupNote> {
  const { userId, ...noteData } = data
  const res = await fetch(`/api/groups/${groupId}/notes/${noteId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...noteData, userId }),
  })
  if (!res.ok) throw new Error('Failed to update note')
  return res.json()
}

async function deleteGroupNote(groupId: string, noteId: string, userId: string): Promise<void> {
  const res = await fetch(`/api/groups/${groupId}/notes/${noteId}?userId=${userId}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete note')
}

// Helper: Build tree from flat folder list
function buildFolderTree<T extends { id: string; parentId: string | null; children?: T[] }>(folders: T[]): T[] {
  const map = new Map<string, T>()
  folders.forEach(f => map.set(f.id, { ...f, children: [] }))
  const root: T[] = []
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
function getFolderPath<T extends { id: string; parentId: string | null }>(folders: T[], targetId: string | null): { id: string | null; name: string }[] {
  const path: { id: string | null; name: string }[] = [{ id: null, name: '🏠 หน้าหลัก' }]
  if (!targetId) return path

  const map = new Map<string, T>()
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
    selectedGroupId,
    setSelectedGroupId,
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

  const queryClientInstance = useQueryClient()

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Listen for groups refresh event
  useEffect(() => {
    const handler = () => {
      queryClientInstance.invalidateQueries({ queryKey: ['groups'] })
      queryClientInstance.invalidateQueries({ queryKey: ['group-folders'] })
    }
    window.addEventListener('groups-refresh', handler)
    return () => window.removeEventListener('groups-refresh', handler)
  }, [queryClientInstance])

  // Listen for Google Drive import success
  useEffect(() => {
    const handler = () => {
      queryClientInstance.invalidateQueries({ queryKey: ['notes'] })
    }
    window.addEventListener('gdrive-import-success', handler)
    return () => window.removeEventListener('gdrive-import-success', handler)
  }, [queryClientInstance])

  // Determine if we're in group view
  const isGroupView = !!selectedGroupId

  // ===== QUERIES =====

  // Personal queries (only when not in group view)
  const { data: personalFolders = [], isLoading: personalFoldersLoading } = useQuery({
    queryKey: ['folders', user?.id],
    queryFn: () => fetchFolders(user?.id || null),
    enabled: !isGroupView,
  })

  const { data: personalNotes = [], isLoading: personalNotesLoading } = useQuery({
    queryKey: ['notes', currentFolderId, user?.id],
    queryFn: () => fetchNotes(currentFolderId, user?.id || null),
    enabled: !isGroupView,
  })

  // Group queries
  const { data: groups = [], isLoading: groupsLoading } = useQuery({
    queryKey: ['groups', user?.id],
    queryFn: () => fetchGroups(user!.id),
    enabled: !!user,
  })

  const currentGroup = groups.find(g => g.id === selectedGroupId)

  const { data: groupFolders = [], isLoading: groupFoldersLoading } = useQuery({
    queryKey: ['group-folders', selectedGroupId, user?.id],
    queryFn: () => fetchGroupFolders(selectedGroupId!, user!.id),
    enabled: !!selectedGroupId && !!user,
  })

  const { data: groupNotes = [], isLoading: groupNotesLoading } = useQuery({
    queryKey: ['group-notes', selectedGroupId, currentFolderId],
    queryFn: () => fetchGroupNotes(selectedGroupId!, currentFolderId),
    enabled: !!selectedGroupId,
  })

  // Active data based on view
  const folders = isGroupView ? groupFolders : personalFolders
  const notes = isGroupView ? groupNotes : personalNotes
  const foldersLoading = isGroupView ? groupFoldersLoading : personalFoldersLoading
  const notesLoading = isGroupView ? groupNotesLoading : personalNotesLoading

  // ===== PERSONAL MUTATIONS =====
  const createFolderMutation = useMutation({
    mutationFn: (data: { name: string; parentId?: string }) =>
      createFolder({ ...data, userId: user?.id || undefined }),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['folders'] }),
    onError: (err) => showToast(err.message, 'error'),
  })

  const updateFolderMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => updateFolder(id, { name }),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['folders'] }),
    onError: (err) => showToast(err.message, 'error'),
  })

  const deleteFolderMutation = useMutation({
    mutationFn: deleteFolder,
    onSuccess: () => {
      queryClientInstance.invalidateQueries({ queryKey: ['folders'] })
      queryClientInstance.invalidateQueries({ queryKey: ['notes'] })
      if (currentFolderId) useStore.getState().setCurrentFolderId(null)
    },
  })

  const createNoteMutation = useMutation({
    mutationFn: (data: { title?: string; content?: string; folderId?: string }) =>
      createNote({ ...data, userId: user?.id || undefined }),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['notes'] }),
    onError: (err) => {
      showToast(err.message, 'error')
      if (err.message.includes('อัปเกรด')) setMembershipPanel(true)
    },
  })

  const updateNoteMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<Note>) => updateNote(id, data),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['notes'] }),
  })

  const deleteNoteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['notes'] }),
  })

  // ===== GROUP MUTATIONS =====
  const createGroupFolderMutation = useMutation({
    mutationFn: (data: { name: string; parentId?: string }) =>
      createGroupFolder({ ...data, groupId: selectedGroupId!, userId: user!.id }),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['group-folders'] }),
    onError: (err) => showToast(err.message, 'error'),
  })

  const updateGroupFolderMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      updateGroupFolder(selectedGroupId!, id, { name, userId: user!.id }),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['group-folders'] }),
    onError: (err) => showToast(err.message, 'error'),
  })

  const deleteGroupFolderMutation = useMutation({
    mutationFn: (id: string) => deleteGroupFolder(selectedGroupId!, id, user!.id),
    onSuccess: () => {
      queryClientInstance.invalidateQueries({ queryKey: ['group-folders'] })
      queryClientInstance.invalidateQueries({ queryKey: ['group-notes'] })
      if (currentFolderId) useStore.getState().setCurrentFolderId(null)
    },
  })

  const createGroupNoteMutation = useMutation({
    mutationFn: (data: { title?: string; content?: string; folderId?: string }) =>
      createGroupNote({ ...data, groupId: selectedGroupId!, userId: user!.id }),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['group-notes'] }),
    onError: (err) => showToast(err.message, 'error'),
  })

  // Listen for group note create event (after mutation declaration)
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (selectedGroupId && user) {
        createGroupNoteMutation.mutate({
          title: '',
          content: '',
          folderId: detail?.folderId || null,
          groupId: selectedGroupId,
          userId: user.id,
        })
      }
    }
    window.addEventListener('group-note-create', handler)
    return () => window.removeEventListener('group-note-create', handler)
  }, [selectedGroupId, user, createGroupNoteMutation])

  const updateGroupNoteMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<GroupNote>) =>
      updateGroupNote(selectedGroupId!, id, { ...data, userId: user!.id }),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['group-notes'] }),
  })

  const deleteGroupNoteMutation = useMutation({
    mutationFn: (id: string) => deleteGroupNote(selectedGroupId!, id, user!.id),
    onSuccess: () => queryClientInstance.invalidateQueries({ queryKey: ['group-notes'] }),
  })

  // Modal submit handler
  const handleModalSubmit = useCallback((e: Event) => {
    const detail = (e as CustomEvent).detail
    const { type, targetId, value, groupId } = detail

    if (isGroupView && selectedGroupId && user) {
      switch (type) {
        case 'create-group-folder':
          createGroupFolderMutation.mutate({ name: value, parentId: targetId || undefined })
          break
        case 'rename-group-folder':
          if (targetId) updateGroupFolderMutation.mutate({ id: targetId, name: value })
          break
        case 'confirm-delete':
          if (targetId) {
            deleteGroupFolderMutation.mutate(targetId)
          }
          break
      }
    } else {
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
            const folder = (personalFolders as Array<{ id: string }>).find(f => f.id === targetId)
            if (folder) {
              deleteFolderMutation.mutate(targetId)
            } else {
              deleteNoteMutation.mutate(targetId)
            }
          }
          break
      }
    }
  }, [isGroupView, selectedGroupId, user, folders, createFolderMutation, updateFolderMutation, deleteFolderMutation, createNoteMutation, deleteNoteMutation, createGroupFolderMutation, updateGroupFolderMutation, deleteGroupFolderMutation, personalFolders])

  useEffect(() => {
    window.addEventListener('modal-submit', handleModalSubmit)
    return () => window.removeEventListener('modal-submit', handleModalSubmit)
  }, [handleModalSubmit])

  // Context menu handler
  const handleSidebarContextMenu = useCallback((e: React.MouseEvent, type: 'folder' | 'root' | 'group-folder', id: string | null, groupId?: string | null) => {
    const store = useStore.getState()

    if (type === 'group-folder' && id && groupId) {
      const folder = (groupFolders as Array<{ id: string; name: string }>).find(f => f.id === id)
      store.setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'group-folder',
        targetId: id,
        groupId,
      })
      if (folder) {
        store.setModal({
          visible: false,
          type: 'rename-group-folder',
          targetId: id,
          targetName: folder.name,
          groupId,
        })
      }
    } else if (type === 'folder' && id) {
      const folder = (personalFolders as Array<{ id: string; name: string }>).find(f => f.id === id)
      store.setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'folder',
        targetId: id,
      })
      if (folder) {
        store.setModal({
          visible: false,
          type: 'rename-folder',
          targetId: id,
          targetName: folder.name,
        })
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
  }, [groupFolders, personalFolders])

  // Build tree and path
  const folderTree = buildFolderTree(folders as Array<{ id: string; parentId: string | null; children?: unknown }>) as typeof folders
  const folderPath = getFolderPath(folders as Array<{ id: string; parentId: string | null }>, currentFolderId)
  const currentFolders = currentFolderId
    ? (folders.find(f => f.id === currentFolderId)?.children || [])
    : folderTree

  // Sort notes: pinned first
  const sortedNotes = [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return 0
  })

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        folders={buildFolderTree(personalFolders as Array<{ id: string; parentId: string | null; children?: unknown }>) as typeof personalFolders}
        groupFolders={groupFolders}
        groups={groups}
        onContextMenu={handleSidebarContextMenu}
      />
      <ContextMenu />
      {modal.visible && <Modal />}
      <AuthModal />
      <MembershipPanel />
      <GroupPanel />
      <GroupDetailPanel />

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
        <TopBar
          folderPath={folderPath}
          currentGroupName={isGroupView ? currentGroup?.name : undefined}
        />

        <div style={{ flex: 1 }}>
          {/* Group banner */}
          {isGroupView && currentGroup && (
            <div className="group-view-banner">
              <div className="group-view-banner-icon">{currentGroup.icon}</div>
              <div className="group-view-banner-info">
                <h2>{currentGroup.name}</h2>
                {currentGroup.description && <p>{currentGroup.description}</p>}
              </div>
              <button
                className="btn"
                onClick={() => useStore.getState().setGroupDetailId(selectedGroupId)}
                style={{ flexShrink: 0 }}
              >
                ⚙️ จัดการกลุ่ม
              </button>
            </div>
          )}

          {/* Logged-out banner */}
          {!user && !isGroupView && (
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
                  <button className="btn" onClick={() => setMembershipPanel(true)}>
                    💎 ดูแพ็กเกจ
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Login CTA for groups when not logged in */}
          {!user && (
            <div className="upgrade-cta" onClick={() => useStore.getState().setAuthModal('login')} style={{ cursor: 'pointer' }}>
              <span className="upgrade-cta-text">💡 เข้าสู่ระบบเพื่อสร้างและเข้าร่วมกลุ่ม</span>
              <span className="upgrade-cta-arrow">→</span>
            </div>
          )}

          {/* Upgrade CTA for free users */}
          {user && user.membership?.tier === 'free' && !isGroupView && (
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
                onRename={(id, name) => {
                  if (isGroupView && selectedGroupId && user) {
                    updateGroupFolderMutation.mutate({ id, name })
                  } else {
                    updateFolderMutation.mutate({ id, name })
                  }
                }}
                onDelete={(id) => {
                  if (isGroupView && selectedGroupId && user) {
                    deleteGroupFolderMutation.mutate(id)
                  } else {
                    deleteFolderMutation.mutate(id)
                  }
                }}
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
              {sortedNotes.map(note => {
                const noteData = note as unknown as Note & { createdBy?: { id: string; name: string; image?: string | null } }
                return (
                  <NoteCard
                    key={noteData.id}
                    note={noteData}
                    onUpdate={(id, data) => {
                      if (isGroupView && selectedGroupId && user) {
                        updateGroupNoteMutation.mutate({ id, ...data })
                      } else {
                        updateNoteMutation.mutate({ id, ...data })
                      }
                    }}
                    onDelete={(id) => {
                      if (isGroupView && selectedGroupId && user) {
                        deleteGroupNoteMutation.mutate(id)
                      } else {
                        deleteNoteMutation.mutate(id)
                      }
                    }}
                    createdBy={isGroupView ? noteData.createdBy : null}
                    showAuthor={isGroupView}
                  />
                )
              })}
            </div>
          ) : currentFolders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-emoji">{isGroupView ? '👥' : '📝'}</div>
              <div className="empty-text">
                {isGroupView ? 'ยังไม่มีโน้ตในกลุ่มนี้' : 'ยังไม่มีโน้ต'}
              </div>
              <div className="empty-hint">
                {user
                  ? isGroupView ? 'กดปุ่ม "โน้ตใหม่" เพื่อเริ่มต้นเขียนร่วมกัน' : 'กดปุ่ม "โน้ตใหม่" เพื่อเริ่มต้นเขียน'
                  : 'เข้าสู่ระบบเพื่อเริ่มต้นจดโน้ต'}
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
