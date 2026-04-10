'use client'

import { useState } from 'react'
import { useStore } from '@/store/useStore'

interface Folder {
  id: string
  name: string
  parentId: string | null
  order: number
  children?: Folder[]
}

interface FolderGridProps {
  folders: Folder[]
  onNavigate: (folderId: string) => void
  onRename: (folderId: string, name: string) => void
  onDelete: (folderId: string) => void
}

const FOLDER_EMOJIS = ['📁', '📂', '🗂️', '📋', '📃', '📑', '📎', '🗃️']

export default function FolderGrid({ folders, onNavigate, onRename, onDelete }: FolderGridProps) {
  const { setModal, setContextMenu } = useStore()
  const [hoveredFolder, setHoveredFolder] = useState<string | null>(null)

  if (folders.length === 0) return null

  return (
    <div className="folders-grid">
      {folders.map((folder, idx) => (
        <div
          key={folder.id}
          className="folder-card"
          onClick={() => onNavigate(folder.id)}
          onMouseEnter={() => setHoveredFolder(folder.id)}
          onMouseLeave={() => setHoveredFolder(null)}
          onContextMenu={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setContextMenu({
              visible: true,
              x: e.clientX,
              y: e.clientY,
              type: 'folder',
              targetId: folder.id,
            })
            // Set the target name for rename modal
            useStore.getState().setModal({
              visible: false,
              type: null,
              targetId: folder.id,
              targetName: folder.name,
            })
          }}
        >
          <div className="folder-card-actions">
            {hoveredFolder === folder.id && (
              <>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    setModal({
                      visible: true,
                      type: 'confirm-delete',
                      targetId: folder.id,
                      targetName: folder.name,
                    })
                  }}
                  title="ลบ"
                >
                  ×
                </button>
              </>
            )}
          </div>
          <span className="folder-emoji">
            {FOLDER_EMOJIS[idx % FOLDER_EMOJIS.length]}
          </span>
          <span className="folder-name">{folder.name}</span>
        </div>
      ))}
    </div>
  )
}
