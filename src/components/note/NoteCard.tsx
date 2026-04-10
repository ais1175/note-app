'use client'

import { useState } from 'react'

interface Note {
  id: string
  title: string
  content: string
  pinned: boolean
  createdAt: string
  folderId: string | null
}

interface NoteCardProps {
  note: Note
  onUpdate: (id: string, data: Partial<Note>) => void
  onDelete: (id: string) => void
  createdBy?: { id: string; name: string; image?: string | null } | null
  showAuthor?: boolean
}

export default function NoteCard({ note, onUpdate, onDelete, createdBy, showAuthor }: NoteCardProps) {
  const [editingTitle, setEditingTitle] = useState(false)
  const [editingContent, setEditingContent] = useState(false)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className={`note-card ${note.pinned ? 'pinned' : ''}`}>
      <div className="note-card-actions">
        <button
          className="pin-btn"
          onClick={() => onUpdate(note.id, { pinned: !note.pinned })}
          title={note.pinned ? 'ยกเลิกปักหมุด' : 'ปักหมุด'}
        >
          {note.pinned ? '📌' : '📍'}
        </button>
        <button
          className="delete-btn"
          onClick={() => onDelete(note.id)}
          title="ลบ"
        >
          ×
        </button>
      </div>

      <input
        className="note-card-title"
        value={note.title || 'โน้ตไม่มีชื่อ'}
        onChange={(e) => onUpdate(note.id, { title: e.target.value })}
        onFocus={() => setEditingTitle(true)}
        onBlur={() => setEditingTitle(false)}
        placeholder="ชื่อโน้ต..."
      />

      <textarea
        className="note-card-content"
        value={note.content}
        onChange={(e) => onUpdate(note.id, { content: e.target.value })}
        onFocus={() => setEditingContent(true)}
        onBlur={() => setEditingContent(false)}
        placeholder="เขียนโน้ตของคุณที่นี่..."
        rows={3}
      />

      <div className="note-card-footer-row">
        <span className="note-card-date">
          {formatDate(note.createdAt)}
        </span>
        {showAuthor && createdBy && (
          <span className="note-card-author">
            โดย {createdBy.name}
          </span>
        )}
      </div>
    </div>
  )
}
