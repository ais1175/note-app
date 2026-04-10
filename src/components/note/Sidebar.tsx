'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import UsageMeter from './UsageMeter'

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

interface GroupInfo {
  id: string
  name: string
  icon: string
  _count?: {
    members: number
    folders: number
  }
  memberRole?: string
}

interface SidebarProps {
  folders: Folder[]
  groupFolders: GroupFolder[]
  groups: GroupInfo[]
  onContextMenu: (e: React.MouseEvent, type: 'folder' | 'root' | 'group-folder', id: string | null, groupId?: string | null) => void
}

export default function Sidebar({ folders, groupFolders, groups, onContextMenu }: SidebarProps) {
  const {
    currentFolderId,
    setCurrentFolderId,
    sidebarOpen,
    sidebarWidth,
    setSidebarOpen,
    setSidebarWidth,
    selectedGroupId,
    setSelectedGroupId,
    user,
    setGroupPanelOpen,
  } = useStore()

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const resizingRef = useRef(false)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)

  // Auto-expand parents when navigating
  useEffect(() => {
    if (!currentFolderId) return
    const expandParent = (items: (Folder | GroupFolder)[], targetId: string): boolean => {
      for (const f of items) {
        if (f.id === targetId) return true
        if (f.children && expandParent(f.children, targetId)) {
          setExpandedFolders(prev => new Set(prev).add(f.id))
          return true
        }
      }
      return false
    }
    if (selectedGroupId) {
      expandParent(groupFolders, currentFolderId)
    } else {
      expandParent(folders, currentFolderId)
    }
  }, [currentFolderId, folders, groupFolders, selectedGroupId])

  const toggleExpand = useCallback((folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev)
      if (next.has(folderId)) {
        next.delete(folderId)
      } else {
        next.add(folderId)
      }
      return next
    })
  }, [])

  const toggleGroupExpand = useCallback((groupId: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }, [])

  const handleResize = useCallback((e: MouseEvent) => {
    if (!resizingRef.current) return
    const delta = e.clientX - startXRef.current
    const newWidth = Math.max(180, Math.min(400, startWidthRef.current + delta))
    setSidebarWidth(newWidth)
  }, [setSidebarWidth])

  useEffect(() => {
    const handleResizeEnd = () => {
      resizingRef.current = false
      document.removeEventListener('mousemove', handleResize)
      document.removeEventListener('mouseup', handleResizeEnd)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    return () => {
      document.removeEventListener('mousemove', handleResize)
      document.removeEventListener('mouseup', handleResizeEnd)
    }
  }, [handleResize])

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    resizingRef.current = true
    startXRef.current = e.clientX
    startWidthRef.current = sidebarWidth
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    document.addEventListener('mousemove', handleResize)
    document.addEventListener('mouseup', () => {
      resizingRef.current = false
      document.removeEventListener('mousemove', handleResize)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    })
  }, [sidebarWidth, handleResize])

  const rootFolders = folders.filter(f => !f.parentId)

  const renderTree = (items: (Folder | GroupFolder)[], depth: number = 0, groupId?: string) => {
    return items.map(folder => {
      const hasChildren = folder.children && folder.children.length > 0
      const isExpanded = expandedFolders.has(folder.id)
      const isActive = currentFolderId === folder.id && selectedGroupId === (groupId || null)
      const paddingLeft = 12 + depth * 16

      return (
        <div key={folder.id}>
          <div
            className={`tree-item ${isActive ? 'active' : ''}`}
            style={{ paddingLeft }}
            data-id={folder.id}
            data-root="false"
            data-group-id={groupId || ''}
            onClick={(e) => {
              e.stopPropagation()
              setCurrentFolderId(folder.id)
              setSelectedGroupId(groupId || null)
              setSidebarOpen(false)
            }}
            onContextMenu={(e) => {
              e.preventDefault()
              onContextMenu(e, groupId ? 'group-folder' : 'folder', folder.id, groupId || null)
            }}
          >
            <span
              className="tree-toggle"
              onClick={(e) => {
                e.stopPropagation()
                if (hasChildren) toggleExpand(folder.id)
              }}
              style={{ visibility: hasChildren ? 'visible' : 'hidden' }}
            >
              {isExpanded ? '◉' : '○'}
            </span>
            <span className="tree-label">📁 {folder.name}</span>
          </div>
          {hasChildren && isExpanded && (
            <div className="tree-children">
              {renderTree(folder.children!, depth + 1, groupId)}
            </div>
          )}
        </div>
      )
    })
  }

  const buildGroupFolderTree = (folders: GroupFolder[]): GroupFolder[] => {
    const map = new Map<string, GroupFolder>()
    folders.forEach(f => map.set(f.id, { ...f, children: [] }))
    const root: GroupFolder[] = []
    map.forEach(f => {
      if (f.parentId && map.has(f.parentId)) {
        map.get(f.parentId)!.children!.push(f)
      } else {
        root.push(f)
      }
    })
    return root
  }

  const groupRootFolders = buildGroupFolderTree(groupFolders)

  return (
    <>
      <div
        className={`mobile-overlay ${sidebarOpen ? 'visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />
      <aside
        className={`sidebar note-scrollbar ${sidebarOpen ? 'open' : ''}`}
        style={{ width: sidebarWidth }}
      >
        <div className="sidebar-header">
          💻 รายการโปรเจกต์
        </div>

        {/* Personal folders section */}
        <div className="sidebar-section">
          <div className="sidebar-section-title">
            📁 ส่วนตัว
          </div>
          <div className="sidebar-tree">
            <div
              className={`tree-item ${currentFolderId === null && !selectedGroupId ? 'active' : ''}`}
              data-root="true"
              onClick={(e) => {
                e.stopPropagation()
                setCurrentFolderId(null)
                setSelectedGroupId(null)
                setSidebarOpen(false)
              }}
              onContextMenu={(e) => {
                e.preventDefault()
                onContextMenu(e, 'root', null)
              }}
            >
              <span className="tree-toggle" style={{ visibility: 'hidden' }}>○</span>
              <span className="tree-label">🏠 หน้าหลัก</span>
            </div>
            {renderTree(rootFolders)}
          </div>
        </div>

        {/* Groups section */}
        {user && (
          <div className="sidebar-section">
            <div className="sidebar-section-title">
              <span>👥 กลุ่ม</span>
              <button
                className="sidebar-section-add"
                onClick={() => setGroupPanelOpen(true)}
                title="เปิดแผงกลุ่ม"
              >
                +
              </button>
            </div>
            <div className="sidebar-tree">
              {groups.length === 0 ? (
                <div className="sidebar-empty-hint" onClick={() => setGroupPanelOpen(true)}>
                  ยังไม่มีกลุ่ม — คลิกเพื่อสร้าง
                </div>
              ) : (
                groups.map(group => {
                  const groupFoldersForThisGroup = groupRootFolders.filter(f => f.groupId === group.id)
                  const isExpanded = expandedGroups.has(group.id)
                  const isActiveGroup = selectedGroupId === group.id && !currentFolderId

                  return (
                    <div key={group.id}>
                      <div
                        className={`tree-item group-tree-item ${isActiveGroup ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedGroupId(group.id)
                          setCurrentFolderId(null)
                          setSidebarOpen(false)
                        }}
                      >
                        <span
                          className="tree-toggle"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleGroupExpand(group.id)
                          }}
                          style={{ visibility: 'visible' }}
                        >
                          {isExpanded ? '◉' : '○'}
                        </span>
                        <span className="tree-label">
                          {group.icon} {group.name}
                          <span className="group-member-count">{group._count?.members || 1}</span>
                        </span>
                      </div>
                      {isExpanded && groupFoldersForThisGroup.length > 0 && (
                        <div className="tree-children">
                          {renderTree(groupFoldersForThisGroup, 0, group.id)}
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <UsageMeter />
        </div>
        <div
          className="sidebar-resize-handle"
          onMouseDown={handleResizeStart}
        />
      </aside>
    </>
  )
}
