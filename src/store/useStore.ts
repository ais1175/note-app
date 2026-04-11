import { create } from 'zustand'

export type ThemeName = 'default' | 'ocean' | 'cyberpunk' | 'nature' | 'sakura' | 'noir' | 'dark-noir'
export type MembershipTier = 'free' | 'pro' | 'premium'

export interface UserInfo {
  id: string
  name: string
  email: string
  image?: string | null
  createdAt: string
  membership?: {
    tier: MembershipTier
    startedAt: string
    expiresAt?: string | null
  }
}

export interface GroupInfo {
  id: string
  name: string
  description?: string | null
  icon: string
  createdBy: string
  createdAt: string
  updatedAt: string
  _count?: {
    members: number
    folders: number
  }
  memberRole?: string
}

export interface GroupMemberInfo {
  id: string
  userId: string
  groupId: string
  role: string
  joinedAt: string
  invitedBy?: string | null
  user: {
    id: string
    name: string
    email: string
    image?: string | null
  }
}

export interface MembershipInfo {
  tier: MembershipTier
  startedAt: string
  expiresAt?: string | null
  limits: {
    maxFolders: number
    maxNotes: number
    maxNoteLength: number
    themes: boolean
    export: boolean
  }
  usage: {
    folders: number
    notes: number
    folderPercent: number
    notePercent: number
  }
}

export interface DriveFileInfo {
  id: string
  name: string
  mimeType: string
  size: string
  modifiedTime: string
  thumbnailLink?: string
  isFolder: boolean
  parents?: string[]
}

interface AppState {
  // User & Auth
  user: UserInfo | null
  setUser: (user: UserInfo | null) => void

  // Auth modal
  authModal: 'login' | 'register' | null
  setAuthModal: (modal: 'login' | 'register' | null) => void

  // Membership panel
  membershipPanel: boolean
  setMembershipPanel: (open: boolean) => void

  // User profile panel
  profilePanel: boolean
  setProfilePanel: (open: boolean) => void

  // Current selected folder (null = root)
  currentFolderId: string | null
  setCurrentFolderId: (id: string | null) => void

  // Group state
  selectedGroupId: string | null
  setSelectedGroupId: (id: string | null) => void

  groupPanelOpen: boolean
  setGroupPanelOpen: (open: boolean) => void

  groupDetailId: string | null
  setGroupDetailId: (id: string | null) => void

  // Theme
  theme: ThemeName
  setTheme: (theme: ThemeName) => void

  // Sidebar
  sidebarOpen: boolean
  sidebarWidth: number
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setSidebarWidth: (width: number) => void

  // Context menu
  contextMenu: {
    visible: boolean
    x: number
    y: number
    type: 'folder' | 'note' | 'root' | 'group-folder' | null
    targetId: string | null
    groupId?: string | null
  }
  setContextMenu: (menu: AppState['contextMenu']) => void
  hideContextMenu: () => void

  // Google Drive
  googleDrivePanel: boolean
  setGoogleDrivePanel: (open: boolean) => void
  googleDriveConnected: boolean
  setGoogleDriveConnected: (connected: boolean) => void
  googleDriveFiles: DriveFileInfo[] | null
  setGoogleDriveFiles: (files: DriveFileInfo[] | null) => void

  // Modal
  modal: {
    visible: boolean
    type: 'create-folder' | 'rename-folder' | 'create-note' | 'confirm-delete' | 'create-group-folder' | 'rename-group-folder' | null
    targetId: string | null
    targetName: string | null
    groupId?: string | null
  }
  setModal: (modal: AppState['modal']) => void
  hideModal: () => void
}

export const useStore = create<AppState>((set) => ({
  // User & Auth
  user: null,
  setUser: (user) => {
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('note-user', JSON.stringify(user))
      } else {
        localStorage.removeItem('note-user')
      }
    }
    set({ user })
  },

  authModal: null,
  setAuthModal: (modal) => set({ authModal: modal }),

  membershipPanel: false,
  setMembershipPanel: (open) => set({ membershipPanel: open }),

  profilePanel: false,
  setProfilePanel: (open) => set({ profilePanel: open }),

  currentFolderId: null,
  setCurrentFolderId: (id) => set({ currentFolderId: id }),

  // Group state
  selectedGroupId: null,
  setSelectedGroupId: (id) => set({ selectedGroupId: id }),

  groupPanelOpen: false,
  setGroupPanelOpen: (open) => set({ groupPanelOpen: open }),

  groupDetailId: null,
  setGroupDetailId: (id) => set({ groupDetailId: id }),

  theme: 'default',
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('note-theme', JSON.stringify(theme))
    }
    set({ theme })
  },

  sidebarOpen: false,
  sidebarWidth: 240,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarWidth: (width) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('note-sidebar-width', JSON.stringify(width))
    }
    set({ sidebarWidth: width })
  },

  contextMenu: { visible: false, x: 0, y: 0, type: null, targetId: null },
  setContextMenu: (menu) => set({ contextMenu: menu }),
  hideContextMenu: () =>
    set({ contextMenu: { visible: false, x: 0, y: 0, type: null, targetId: null } }),

  // Google Drive
  googleDrivePanel: false,
  setGoogleDrivePanel: (open) => set({ googleDrivePanel: open }),

  googleDriveConnected: typeof window !== 'undefined'
    ? localStorage.getItem('note-gdrive-connected') === 'true'
    : false,
  setGoogleDriveConnected: (connected) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('note-gdrive-connected', String(connected))
    }
    set({ googleDriveConnected: connected })
  },

  googleDriveFiles: null,
  setGoogleDriveFiles: (files) => set({ googleDriveFiles: files }),

  modal: { visible: false, type: null, targetId: null, targetName: null },
  setModal: (modal) => set({ modal }),
  hideModal: () => set({ modal: { visible: false, type: null, targetId: null, targetName: null } }),
}))
