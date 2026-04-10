'use client'

import { useStore } from '@/store/useStore'
import { useEffect, useCallback } from 'react'

interface ContextMenuState {
  visible: boolean
  x: number
  y: number
  type: 'folder' | 'note' | 'root' | 'group-folder' | null
  targetId: string | null
  groupId?: string | null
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
      const target = e.target as HTMLElement
      const sidebar = target.closest('.sidebar')
      if (!sidebar) return

      e.preventDefault()

      const treeItem = target.closest('.tree-item')
      if (treeItem) {
        const id = treeItem.getAttribute('data-id')
        const isRoot = treeItem.getAttribute('data-root') === 'true'
        const groupIdAttr = treeItem.getAttribute('data-group-id')

        setContextMenu({
          visible: true,
          x: e.clientX,
          y: e.clientY,
          type: isRoot ? 'root' : (groupIdAttr ? 'group-folder' : 'folder'),
          targetId: isRoot ? null : id,
          groupId: groupIdAttr || null,
        })
      }
    }

    document.addEventListener('contextmenu', handleContextMenu)
    return () => document.removeEventListener('contextmenu', handleContextMenu)
  }, [setContextMenu])

  if (!contextMenu.visible) return null

  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(contextMenu.x, window.innerWidth - 180),
    top: Math.min(contextMenu.y, window.innerHeight - 150),
    zIndex: 100,
  }

  const isRoot = contextMenu.type === 'root'
  const isFolder = contextMenu.type === 'folder'
  const isGroupFolder = contextMenu.type === 'group-folder'
  const isNote = contextMenu.type === 'note'

  return (
    <div className="context-menu" style={style}>
      {isGroupFolder && (
        <>
          <button
            className="context-menu-item"
            onClick={() => {
              hideContextMenu()
              setModal({
                visible: true,
                type: 'create-group-folder',
                targetId: contextMenu.targetId,
                targetName: null,
                groupId: contextMenu.groupId,
              })
            }}
          >
            📁 สร้างโฟลเดอร์ใหม่
          </button>
          <button
            className="context-menu-item"
            onClick={() => {
              hideContextMenu()
              window.dispatchEvent(new CustomEvent('group-note-create', {
                detail: { folderId: contextMenu.targetId },
              }))
            }}
          >
            📝 สร้างโน้ตใหม่
          </button>
          <div className="context-menu-divider" />
          <button
            className="context-menu-item"
            onClick={() => {
              hideContextMenu()
              setModal({
                visible: true,
                type: 'rename-group-folder',
                targetId: contextMenu.targetId,
                targetName: '',
                groupId: contextMenu.groupId,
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
                groupId: contextMenu.groupId,
              })
            }}
          >
            🗑️ ลบโฟลเดอร์
          </button>
        </>
      )}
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
              hideContextMenu()
              setModal({
                visible: true,
                type: 'rename-folder',
                targetId: contextMenu.targetId,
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
              useStore.getState().setSelectedGroupId(null)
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
