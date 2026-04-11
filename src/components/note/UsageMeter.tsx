'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/store/useStore'

export default function UsageMeter() {
  const { user } = useStore()
  const [info, setInfo] = useState<{
    folderPercent: number
    notePercent: number
    folders: number
    notes: number
    maxFolders: number
    maxNotes: number
  } | null>(null)

  useEffect(() => {
 const userId = user?.id
    if (!userId) return
    let cancelled = false
    const fetchUsage = async () => {
      try {
        const res = await fetch(`/api/membership?userId=${userId}`)
        if (res.ok && !cancelled) {
          const data = await res.json()
          setInfo({
            folderPercent: data.usage.folderPercent,
            notePercent: data.usage.notePercent,
            folders: data.usage.folders,
            notes: data.usage.notes,
            maxFolders: data.limits.maxFolders,
            maxNotes: data.limits.maxNotes,
          })
        }
      } catch {
        // silent
      }
    }
    fetchUsage()
    return () => { cancelled = true }
  }, [user?.id])

  if (!user || !info) return null

  return (
    <div className="usage-meter">
      <div className="usage-meter-title">
        💎 {user.membership?.tier === 'premium' ? 'พรีเมียม' : user.membership?.tier === 'pro' ? 'โปร' : 'ฟรี'}
      </div>
      <div className="usage-meter-bar">
        <div className="usage-meter-label">
          <span>📁 {info.folders}/{info.maxFolders}</span>
          <span>📝 {info.notes}/{info.maxNotes === 999 ? '∞' : info.maxNotes}</span>
        </div>
        <div className="usage-meter-track">
          <div
            className={`usage-meter-fill ${info.notePercent > 80 ? 'warning' : ''}`}
            style={{ width: `${Math.min(info.notePercent, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
