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

interface SidebarProps {
  folders: Folder[]
  onContextMenu: (e: React.MouseEvent, type: 'folder' | 'root', id: string | null) => void
}

export default function Sidebar({ folders, onContextMenu }: SidebarProps) {
  const {
    currentFolderId,
    setCurrentFolderId,
    sidebarOpen,
    sidebarWidth,
    setSidebarOpen,
    setSidebarWidth,
  } = useStore()

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  const resizingRef = useRef(false)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)

  // Auto-expand parents when navigating
  useEffect(() => {
    if (!currentFolderId) return
    const expandParent = (folders: Folder[], targetId: string): boolean => {
      for (const f of folders) {
        if (f.id === targetId) return true
        if (f.children && expandParent(f.children, targetId)) {
          setExpandedFolders(prev => new Set(prev).add(f.id))
          return true
        }
      }
      return false
    }
    expandParent(folders, currentFolderId)
  }, [currentFolderId, folders])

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
    const handleResizeStart = () => {
      // No-op, actual start is in mousedown handler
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

  const renderTree = (items: Folder[], depth: number = 0) => {
    return items.map(folder => {
      const hasChildren = folder.children && folder.children.length > 0
      const isExpanded = expandedFolders.has(folder.id)
      const isActive = currentFolderId === folder.id
      const paddingLeft = 12 + depth * 16

      return (
        <div key={folder.id}>
          <div
            className={`tree-item ${isActive ? 'active' : ''}`}
            style={{ paddingLeft }}
            data-id={folder.id}
            data-root="false"
            onClick={(e) => {
              e.stopPropagation()
              setCurrentFolderId(folder.id)
              setSidebarOpen(false)
            }}
            onContextMenu={(e) => {
              e.preventDefault()
              onContextMenu(e, 'folder', folder.id)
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
              {renderTree(folder.children!, depth + 1)}
            </div>
          )}
        </div>
      )
    })
  }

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
        <div className="sidebar-tree">
          <div
            className={`tree-item ${currentFolderId === null ? 'active' : ''}`}
            data-root="true"
            onClick={(e) => {
              e.stopPropagation()
              setCurrentFolderId(null)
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
