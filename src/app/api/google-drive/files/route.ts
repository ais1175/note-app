import { NextResponse } from 'next/server'

// ---------- Mock Google Drive file system ----------

interface DriveFile {
  id: string
  name: string
  mimeType: string
  size?: string
  modifiedTime: string
  isFolder: boolean
  parents: string[]
}

// Top-level folders
const rootFolders: DriveFile[] = [
  {
    id: 'folder-1',
    name: 'เอกสารทำงาน',
    mimeType: 'application/vnd.google-apps.folder',
    modifiedTime: '2025-01-15T09:30:00.000Z',
    isFolder: true,
    parents: ['root'],
  },
  {
    id: 'folder-2',
    name: 'รูปภาพ',
    mimeType: 'application/vnd.google-apps.folder',
    modifiedTime: '2025-02-10T14:20:00.000Z',
    isFolder: true,
    parents: ['root'],
  },
  {
    id: 'folder-3',
    name: 'โน้ตส่วนตัว',
    mimeType: 'application/vnd.google-apps.folder',
    modifiedTime: '2025-03-05T11:45:00.000Z',
    isFolder: true,
    parents: ['root'],
  },
  {
    id: 'folder-4',
    name: 'โปรเจกต์',
    mimeType: 'application/vnd.google-apps.folder',
    modifiedTime: '2025-04-20T16:00:00.000Z',
    isFolder: true,
    parents: ['root'],
  },
  {
    id: 'folder-5',
    name: 'บันทึกการประชุม',
    mimeType: 'application/vnd.google-apps.folder',
    modifiedTime: '2025-05-01T08:15:00.000Z',
    isFolder: true,
    parents: ['root'],
  },
]

// Children of each folder
const folderChildren: Record<string, DriveFile[]> = {
  'folder-1': [
    {
      id: 'file-101',
      name: 'สรุปประชุมสัปดาห์.txt',
      mimeType: 'text/plain',
      size: '2.4 KB',
      modifiedTime: '2025-01-14T17:00:00.000Z',
      isFolder: false,
      parents: ['folder-1'],
    },
    {
      id: 'file-102',
      name: 'รายงานประจำเดือน. docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: '156 KB',
      modifiedTime: '2025-01-13T10:30:00.000Z',
      isFolder: false,
      parents: ['folder-1'],
    },
    {
      id: 'file-103',
      name: 'แผนงานไตรมาส 2.md',
      mimeType: 'text/markdown',
      size: '5.1 KB',
      modifiedTime: '2025-01-15T09:30:00.000Z',
      isFolder: false,
      parents: ['folder-1'],
    },
  ],
  'folder-2': [
    {
      id: 'file-201',
      name: 'ภาพถ่ายทริปภูเก็ต.txt',
      mimeType: 'text/plain',
      size: '1.8 KB',
      modifiedTime: '2025-02-08T20:00:00.000Z',
      isFolder: false,
      parents: ['folder-2'],
    },
    {
      id: 'file-202',
      name: 'รายชื่อรูปโปรเจกต์.md',
      mimeType: 'text/markdown',
      size: '3.2 KB',
      modifiedTime: '2025-02-10T14:20:00.000Z',
      isFolder: false,
      parents: ['folder-2'],
    },
  ],
  'folder-3': [
    {
      id: 'file-301',
      name: 'บันทึกความทรงจำ.md',
      mimeType: 'text/markdown',
      size: '4.7 KB',
      modifiedTime: '2025-03-04T23:00:00.000Z',
      isFolder: false,
      parents: ['folder-3'],
    },
    {
      id: 'file-302',
      name: 'สูตรอาหารโปรด.md',
      mimeType: 'text/markdown',
      size: '6.3 KB',
      modifiedTime: '2025-03-05T11:45:00.000Z',
      isFolder: false,
      parents: ['folder-3'],
    },
    {
      id: 'file-303',
      name: 'รายการซื้อของ.txt',
      mimeType: 'text/plain',
      size: '0.9 KB',
      modifiedTime: '2025-03-03T18:30:00.000Z',
      isFolder: false,
      parents: ['folder-3'],
    },
  ],
  'folder-4': [
    {
      id: 'file-401',
      name: 'ไอเดียโปรเจกต์.md',
      mimeType: 'text/markdown',
      size: '8.5 KB',
      modifiedTime: '2025-04-19T15:00:00.000Z',
      isFolder: false,
      parents: ['folder-4'],
    },
    {
      id: 'file-402',
      name: 'ขั้นตอนการพัฒนา.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: '92 KB',
      modifiedTime: '2025-04-20T16:00:00.000Z',
      isFolder: false,
      parents: ['folder-4'],
    },
    {
      id: 'file-403',
      name: 'โครงสร้างฐานข้อมูล.md',
      mimeType: 'text/markdown',
      size: '3.8 KB',
      modifiedTime: '2025-04-18T10:00:00.000Z',
      isFolder: false,
      parents: ['folder-4'],
    },
  ],
  'folder-5': [
    {
      id: 'file-501',
      name: 'สรุปประชุมสัปดาห์.txt',
      mimeType: 'text/plain',
      size: '2.4 KB',
      modifiedTime: '2025-04-30T17:00:00.000Z',
      isFolder: false,
      parents: ['folder-5'],
    },
    {
      id: 'file-502',
      name: 'บันทึกการประชุมทีม.txt',
      mimeType: 'text/plain',
      size: '3.1 KB',
      modifiedTime: '2025-04-28T11:00:00.000Z',
      isFolder: false,
      parents: ['folder-5'],
    },
    {
      id: 'file-503',
      name: 'สรุปการประชุมเชิงปฏิบัติการ.md',
      mimeType: 'text/markdown',
      size: '4.2 KB',
      modifiedTime: '2025-05-01T08:15:00.000Z',
      isFolder: false,
      parents: ['folder-5'],
    },
  ],
}

// Mock file content map for import functionality
export const mockFileContents: Record<string, string> = {
  'file-101': `สรุปประชุมสัปดาห์
===================

วันที่: 13-17 มกราคม 2568
ผู้บันทึก: ทีมงาน

📌 วันจันทร์
- ประชุมเปิดสัปดาห์ สรุปงานที่ค้างอยู่
- มอบหมาย task ใหม่ให้แต่ละทีม
- อัปเดตความก้าวหน้าโปรเจกต์ระบบสมาชิก

📌 วันอังคาร
- Review โค้ด feature ใหม่
- แก้ไข bug ระบบแจ้งเตือน
- เตรียมเอกสารสำหรับลูกค้า

📌 วันพุธ
- ทดสอบระบบร่วมกับ QA
- ปรับปรุง UI หน้า dashboard
- ประชุมกับทีมออกแบบ

📌 วันพฤหัสบดี
- Deploy เวอร์ชัน 2.1 สู่ staging
- ตรวจสอบ performance
- อัปเดตเอกสาร API

📌 วันศุกร์
- Retrospective สัปดาห์
- วางแผนงานสัปดาห์หน้า
- Knowledge sharing session

✅ สิ่งที่ทำได้ตามเป้าหมาย: 80%
⚠️ สิ่งที่ต้องปรับปรุง: ความเร็วในการตอบกลับจากทีมอื่น`,

  'file-102': `รายงานประจำเดือน
==================

เดือน: มกราคม 2568
แผนก: ฝ่ายพัฒนาซอฟต์แวร์

1. ภาพรวม
- โปรเจกต์ที่ดำเนินการ: 3 โปรเจกต์
- จำนวน feature ที่เสร็จ: 12 feature
- Bug ที่แก้ไข: 28 รายการ
- Uptime ของระบบ: 99.7%

2. ความก้าวหน้าโปรเจกต์
- โปรเจกต์ A: เสร็จสิ้น 100%
- โปรเจกต์ B: ดำเนินการ 75%
- โปรเจกต์ C: เริ่มต้น 20%`,

  'file-103': `แผนงานไตรมาส 2
==================

เป้าหมายหลัก:
1. ปล่อย feature ระบบสมาชิกใหม่
2. ปรับปรุงความเร็วระบบ 50%
3. เพิ่ม test coverage เป็น 80%

เดือนเมษายน:
- [x] ออกแบบระบบใหม่
- [x] วางโครงสร้างฐานข้อมูล
- [ ] เริ่มพัฒนา

เดือนพฤษภาคม:
- [ ] Development sprint 1-2
- [ ] Code review และ testing
- [ ] Deploy สู่ staging

เดือนมิถุนายน:
- [ ] UAT กับลูกค้า
- [ ] แก้ไข issues
- [ ] Production release`,

  'file-201': `ภาพถ่ายทริปภูเก็ต
===================

รายชื่อรูปที่ถ่าย:
1. พระใหญ่ - มุมกลางวัน
2. หาดป่าตอง - พระอาทิตย์ตก
3. เกาะพีพี - น้ำทะเลใสมาก
4. ตลาดน้ำ - ของกินอร่อยมาก
5. ลากูน่า - วิวสวยงาม

หมายเหตุ: ต้องแก้ไขสีรูปบางภาพ เนื่องจากแสงแรงเกินไป`,

  'file-202': `รายชื่อรูปโปรเจกต์
====================

โปรเจกต์ A - Logo ใหม่:
- logo-v1.png
- logo-v2.png
- logo-final.svg

โปรเจกต์ B - เว็บไซต์:
- hero-banner.jpg
- about-photo.jpg
- team-photo.jpg

โปรเจกต์ C - แอปมือถือ:
- app-icon.png
- splash-screen.png
- onboarding-1.png`,

  'file-301': `บันทึกความทรงจำ
===================

📷 วันที่ 1 มีนาคม 2568

วันนี้ไปเดินเล่นที่สวนเบญจกิจ อากาศดีมาก
เจอแมวตัวน้อยนอนอยู่ใต้ต้นไม้ น่ารักมาก

📷 วันที่ 3 มีนาคม 2568

ลองทำขนมปังไข่มุกเป็นครั้งแรก
ออกมาไม่สวยเท่าไหร่ แต่รสชาติอร่อยดี!

📷 วันที่ 4 มีนาคม 2568

ไปดูหนังกับเพื่อนที่ห้าง
หนังเรื่อง "The Last Adventure" สนุกมาก แนะนำ!`,

  'file-302': `สูตรอาหารโปรด
==================

🍝 ข้าวผัดกะเพราหมูสับ
วัตถุดิบ:
- หมูสับ 200g
- กระเทียม 5-6 กลีบ
- พริกขี้หนู 5-10 เม็ด (ตามชอบ)
- ใบกะเพรา 1 กำมือ
- ซอสหอยนางรม 1 ช้อนโต๊ะ
- ซีอิ๊วขาว 1 ช้อนโต๊ะ
- น้ำตาล 1 ช้อนชา

วิธีทำ:
1. ตั้งกระทะ ใส่น้ำมัน ร้อนแล้วใส่กระเทียม+พริก
2. ใส่หมูสับ ผัดจนสุก
3. ปรุงรสด้วยซอส+ซีอิ๊ว+น้ำตาล
4. ใส่ใบกะเพราสุดท้าย ผัดเล็กน้อย

🥘 ต้มยำกุ้ง
วัตถุดิบ:
- กุ้งสด 200g
- เห็ดฝอย 100g
- ตะไคร้ 3 ต้น
- ใบมะกรูด 3 ใบ
- พริกขี้หนู 5 เม็ด
- น้ำปลา 2 ช้อนโต๊ะ
- น้ำมะนาว 3 ช้อนโต๊ะ
- น้ำตาล 1 ช้อนโต๊ะ`,

  'file-303': `รายการซื้อของ
=============

🛒 ซื้อของเข้าบ้าน (สัปดาห์นี้)

ผัก-ผลไม้:
- [ ] ผักกวางตุ้ง 2 กำ
- [ ] มะเขือเทศ 500g
- [ ] พริกขี้หนู 100g
- [ ] กระเทียม 1 หัว
- [ ] มะนาว 5 ลูก
- [x] กล้วยหอม 1 หวี

เนื้อสัตว์:
- [ ] หมูสับ 500g
- [ ] ไก่บ้าน 1 กิโล
- [ ] กุ้งสด 500g
- [x] ไข่ไก่ 1 แผง

ของใช้:
- [ ] กระดาษชำระ
- [x] น้ำยาล้างจาน
- [ ] ฟองน้ำสำหรับล้างจาน`,

  'file-401': `ไอเดียโปรเจกต์
================

💡 ไอเดียที่ 1: แอปจดบันทึกด้วย AI
- ใช้ AI สรุปบันทึกอัตโนมัติ
- จัดหมวดหมู่ด้วย NLP
- ค้นหาด้วยภาษาธรรมชาติ
- ราคาต้นทุนประเมิน: 150,000 บาท

💡 ไอเดียที่ 2: ระบบจัดการสต็อก SME
- Track สินค้าเข้า-ออก
- แจ้งเตือนเมื่อสต็อกต่ำ
- รายงานสรุปประจำเดือน
- ราคาต้นทุนประเมิน: 200,000 บาท

💡 ไอเดียที่ 3: แพลตฟอร์มเรียนออนไลน์
- วิดีโอคอร์สพร้อม quiz
- Certificate ออนไลน์
- ระบบชำระเงิน
- ราคาต้นทุนประเมิน: 300,000 บาท

✅ ไอเดียที่น่าสนใจที่สุด: ไอเดียที่ 1
📝 เหตุผล: ตลาดโตเร็ว, ใช้เทคโนโลยีใหม่, MVP ทำได้เร็ว`,

  'file-402': `ขั้นตอนการพัฒนา
==================

Phase 1: วางแผน (2 สัปดาห์)
- รวบรวม requirements
- ออกแบบ UI/UX wireframe
- วางโครงสร้างฐานข้อมูล
- เลือกเทคโนโลยี

Phase 2: พัฒนา MVP (6 สัปดาห์)
- Sprint 1-2: Core features
- Sprint 3-4: User authentication & profiles
- Sprint 5-6: Integrations & testing

Phase 3: Testing & QA (2 สัปดาห์)
- Unit testing
- Integration testing
- UAT กับลูกค้า

Phase 4: Deploy & Monitor (1 สัปดาห์)
- Setup production server
- CI/CD pipeline
- Monitoring & alerting`,

  'file-403': `โครงสร้างฐานข้อมูล
=====================

users
├── id (PK)
├── email (unique)
├── password_hash
├── name
├── avatar_url
├── created_at
└── updated_at

notes
├── id (PK)
├── user_id (FK → users)
├── title
├── content
├── is_pinned
├── folder_id (FK → folders)
├── created_at
└── updated_at

folders
├── id (PK)
├── user_id (FK → users)
├── name
├── parent_id (FK → folders, self-referencing)
├── order
├── created_at
└── updated_at

tags
├── id (PK)
├── name
└── color

note_tags (junction table)
├── note_id (FK → notes)
└── tag_id (FK → tags)`,

  'file-501': `สรุปประชุมสัปดาห์ (28 เม.ย. - 2 พ.ค.)
========================================

📅 วันจันทร์ 28 เม.ย.
- ประชุมเปิดสัปดาห์
- อัปเดต progress โปรเจกต์หลัก
- Action item: ทีม backend แก้ไข API response time

📅 วันอังคาร 29 เม.ย.
- Design review หน้า settings ใหม่
- ลองใช้เครื่องมือ Figma plugin ใหม่
- Action item: ทีม frontend เตรียม mockup version 2

📅 วันพุธ 30 เม.ย.
- Sprint planning สำหรับ sprint 12
- กำหนด velocity target: 40 story points
- Action item: ทุกทีม update Jira board

📅 วันพฤหัสบดี 1 พ.ค.
- Demo day แสดงผลงาน sprint 11
- Feedback จาก stakeholder
- Action item: ปรับปรุง onboarding flow

📅 วันศุกร์ 2 พ.ค.
- Retrospective
- สิ่งที่ไปดี: ทีมทำงานร่วมกันได้ดีขึ้น
- สิ่งที่ต้องปรับ: การสื่อสารระหว่างทีม`,

  'file-502': `บันทึกการประชุมทีม
===================

วันที่: 25 เมษายน 2568
เวลา: 10:00 - 11:30
ผู้เข้าร่วม: ทีม dev 8 คน

1. Agenda
- Review progress สัปดาห์นี้
- ปัญหาที่พบและอุปสรรค
- วางแผนงานสัปดาห์หน้า

2. สิ่งที่ทำได้
- ✅ แก้ไข bug ระบบค้นหา
- ✅ เพิ่ม feature dark mode
- ✅ Optimize database queries

3. ปัญหาที่พบ
- ⚠️ CI/CD pipeline ช้า
- ⚠️ Test coverage ยังไม่ถึงเป้าหมาย

4. Action Items
- @somchai: แก้ไข CI/CD pipeline (ด่วน)
- @somsak: เพิ่ม unit tests (ภายใน 3 วัน)
- @wanchai: Review PR #245`,

  'file-503': `สรุปการประชุมเชิงปฏิบัติการ
============================

วันที่: 1 พฤษภาคม 2568
หัวข้อ: Workshop เทคนิคการเขียนโค้ดที่ดี

📌 Session 1: Clean Code Principles
- ตั้งชื่อตัวแปรให้สื่อความหมาย
- ฟังก์ชันควรทำสิ่งเดียว
- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple, Stupid)

📌 Session 2: Design Patterns
- Singleton Pattern
- Observer Pattern
- Factory Pattern
- Strategy Pattern

📌 Session 3: Testing
- Unit Test vs Integration Test
- TDD (Test-Driven Development)
- Mocking & Stubbing
- Code Coverage

📌 สรุป
- เข้าร่วม 12 คน
- คะแนนความพึงพอใจเฉลี่ย: 4.5/5
- ข้อเสนอแนะ: ควรมี workshop บ่อยขึ้น`,
}

// Default root-level files
const rootFiles: DriveFile[] = [
  {
    id: 'file-root-1',
    name: 'แผนการเรียน.txt',
    mimeType: 'text/plain',
    size: '3.5 KB',
    modifiedTime: '2025-05-10T08:00:00.000Z',
    isFolder: false,
    parents: ['root'],
  },
]

// Add mock content for root-level files
mockFileContents['file-root-1'] = `แผนการเรียน
=============

ภาคเรียนที่ 2/2568

📚 วิชาบังคับ
1. CS301 - โครงสร้างข้อมูลและอัลกอริทึม
   - ครู: ผู้ช่วยศาสตราจารย์สมชาย
   - เวลา: จันทร์ 09:00-12:00
   - ห้อง: CS201

2. CS302 - ระบบฐานข้อมูล
   - ครู: ดร.สุภาพร
   - เวลา: พุธ 13:00-16:00
   - ห้อง: CS105

3. MATH301 - คณิตศาสตร์เชิงตรรกะ
   - ครู: ผู้ช่วยศาสตราจารย์วิชัย
   - เวลา: ศุกร์ 09:00-12:00
   - ห้อง: MATH301

📚 วิชาเลือก
1. CS320 - พัฒนาเว็บแอปพลิเคชัน
2. CS325 - AI ประยุกต์

🎯 เป้าหมายเทอมนี้
- GPA >= 3.5
- ทำโปรเจกต์พิเศษ 1 โปรเจกต์
- เข้าร่วม workshop >= 3 ครั้ง`

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const folderId = searchParams.get('folderId') || 'root'

    let files: DriveFile[]

    if (folderId === 'root') {
      // Return top-level items (folders + root-level files)
      files = [...rootFolders, ...rootFiles]
    } else if (folderChildren[folderId]) {
      files = folderChildren[folderId]
    } else {
      // Folder not found or empty
      files = []
    }

    return NextResponse.json({
      files,
      folderId,
      nextPageToken: null, // Simulated — no pagination in mock
    })
  } catch (error) {
    console.error('Error fetching Google Drive files:', error)
    return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 })
  }
}
