'use client'

import { useStore } from '@/store/useStore'
import { useEffect, useCallback } from 'react'

interface ContextMenuState {
  visible: boolean
  x: number
  y: number
  type: 'folder' | 'note' | 'root' | null
  targetId: string | null
}

export default function ContextMenu() {
  const { contextMenu, hideContextMenu, setModal, setContextMenu } = useStore()

  const handleClickOutside = useCallback(() => {
    if (contextMenu.visible) {
      hideContextMenu()
    }
  }, [contextMenu.visible, hideContextMenu])

  useEffect(() => {
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [handleClickOutside])

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Only handle if clicking on the sidebar area
      const target = e.target as HTMLElement
      const sidebar = target.closest('.sidebar')
      if (!sidebar) return

      e.preventDefault()
      
      const treeItem = target.closest('.tree-item')
      if (treeItem) {
        const id = treeItem.getAttribute('data-id')
        const isRoot = treeItem.getAttribute('data-root') === 'true'
        setContextMenu({
          visible: true,
          x: e.clientX,
          y: e.clientY,
          type: isRoot ? 'root' : 'folder',
          targetId: isRoot ? null : id,
        })
      }
    }

    document.addEventListener('contextmenu', handleContextMenu)
    return () => document.removeEventListener('contextmenu', handleContextMenu)
  }, [setContextMenu])

  if (!contextMenu.visible) return null

  // Adjust position to stay within viewport
  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(contextMenu.x, window.innerWidth - 180),
    top: Math.min(contextMenu.y, window.innerHeight - 150),
    zIndex: 100,
  }

  const isRoot = contextMenu.type === 'root'
  const isFolder = contextMenu.type === 'folder'
  const isNote = contextMenu.type === 'note'

  return (
    <div className="context-menu" style={style}>
      {(isRoot || isFolder) && (
        <>
          <button
            className="context-menu-item"
            onClick={() => {
              hideContextMenu()
              setModal({
                visible: true,
                type: 'create-folder',
                targetId: isFolder ? contextMenu.targetId : null,
                targetName: null,
              })
            }}
          >
            📁 สร้างโฟลเดอร์ใหม่
          </button>
          <button
            className="context-menu-item"
            onClick={() => {
              hideContextMenu()
              setModal({
                visible: true,
                type: 'create-note',
                targetId: isFolder ? contextMenu.targetId : null,
                targetName: null,
              })
            }}
          >
            📝 สร้างโน้ตใหม่
          </button>
        </>
      )}
      {isFolder && (
        <>
          <div className="context-menu-divider" />
          <button
            className="context-menu-item"
            onClick={() => {
              const id = contextMenu.targetId
              hideContextMenu()
              // We need the folder name, so let's use a temp value
              setModal({
                visible: true,
                type: 'rename-folder',
                targetId: id,
                targetName: '',
              })
            }}
          >
            ✏️ เปลี่ยนชื่อ
          </button>
          <button
            className="context-menu-item danger"
            onClick={() => {
              hideContextMenu()
              setModal({
                visible: true,
                type: 'confirm-delete',
                targetId: contextMenu.targetId,
                targetName: '',
              })
            }}
          >
            🗑️ ลบโฟลเดอร์
          </button>
        </>
      )}
      {isRoot && (
        <>
          <div className="context-menu-divider" />
          <button
            className="context-menu-item"
            onClick={() => {
              hideContextMenu()
              useStore.getState().setCurrentFolderId(null)
            }}
          >
            🏠 กลับหน้าหลัก
          </button>
        </>
      )}
    </div>
  )
}

export type { ContextMenuState }
