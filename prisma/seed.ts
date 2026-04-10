import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Clean existing data
  await prisma.note.deleteMany()
  await prisma.folder.deleteMany()
  await prisma.membership.deleteMany()
  await prisma.user.deleteMany()

  // Create test user
  const hashedPassword = await bcrypt.hash('password123', 10)
  const testUser = await prisma.user.create({
    data: {
      name: 'ผู้ใช้ทดสอบ',
      email: 'test@test.com',
      password: hashedPassword,
      membership: {
        create: {
          tier: 'free',
        },
      },
    },
  })

  // Create another test user with pro plan
  const proUser = await prisma.user.create({
    data: {
      name: 'สมาชิกโปร',
      email: 'pro@test.com',
      password: hashedPassword,
      membership: {
        create: {
          tier: 'pro',
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
    },
  })

  // Create folders for test user
  const office = await prisma.folder.create({
    data: { name: 'งานออฟฟิศ', order: 0, userId: testUser.id },
  })
  const personal = await prisma.folder.create({
    data: { name: 'ส่วนตัว', order: 1, userId: testUser.id },
  })
  const study = await prisma.folder.create({
    data: { name: 'เรียนการ', order: 2, userId: testUser.id },
  })

  // Sub-folders
  const meetings = await prisma.folder.create({
    data: { name: 'ประชุม', parentId: office.id, order: 0, userId: testUser.id },
  })
  const projects = await prisma.folder.create({
    data: { name: 'โปรเจกต์', parentId: office.id, order: 1, userId: testUser.id },
  })
  const health = await prisma.folder.create({
    data: { name: 'สุขภาพ', parentId: personal.id, order: 0, userId: testUser.id },
  })

  // Notes for test user
  await prisma.note.create({
    data: {
      title: 'สรุปประชุมสัปดาห์ที่ 12',
      content: '1. อัปเดตความคืบหน้าโปรเจกต์\n2. วางแผนสำหรับสัปดาห์หน้า\n3. มอบหมายงานใหม่ให้ทีม',
      folderId: office.id, userId: testUser.id, pinned: true, order: 0,
    },
  })
  await prisma.note.create({
    data: {
      title: 'รายชื่อโปรเจกต์ Q2',
      content: '- โปรเจกต์ A: ออกแบบ UI ใหม่\n- โปรเจกต์ B: พัฒนา API\n- โปรเจกต์ C: ทดสอบระบบ',
      folderId: office.id, userId: testUser.id, pinned: false, order: 1,
    },
  })
  await prisma.note.create({
    data: {
      title: 'Meeting Notes - Sprint Planning',
      content: 'กำหนด sprint goal สำหรับ 2 สัปดาห์ข้างหน้า\n- ฟีเจอร์ใหม่: ระบบค้นหา\n- แก้ไข bug: ปัญหา login',
      folderId: meetings.id, userId: testUser.id, pinned: true, order: 0,
    },
  })
  await prisma.note.create({
    data: {
      title: 'รายการซื้อของ',
      content: '🥛 นม\n🍞 ขนมปัง\n🥚 ไข่\n🥬 ผักสด\n🍎 ผลไม้',
      folderId: personal.id, userId: testUser.id, pinned: true, order: 0,
    },
  })
  await prisma.note.create({
    data: {
      title: 'ตารางออกกำลังกาย',
      content: 'จันทร์: วิ่ง 30 นาที\nพุธ: โยคะ 45 นาที\nศุกร์: ว่ายน้ำ 1 ชั่วโมง',
      folderId: health.id, userId: testUser.id, pinned: false, order: 0,
    },
  })
  await prisma.note.create({
    data: {
      title: 'บันทึกเรียน TypeScript',
      content: 'วันนี้เรียนเรื่อง:\n- Generic types\n- Utility types (Partial, Required, Pick)\n- Conditional types',
      folderId: study.id, userId: testUser.id, pinned: true, order: 0,
    },
  })
  await prisma.note.create({
    data: {
      title: 'ยินดีต้อนรับสู่ Note App! 📝',
      content: 'นี่คือแอปจดโน้ตของคุณ\nคุณสามารถสร้างโฟลเดอร์และโน้ตได้ตามใจชอบ\nลองคลิกขวาที่แถบด้านซ้ายเพื่อดูเมนูเพิ่มเติม',
      folderId: null, userId: testUser.id, pinned: true, order: 0,
    },
  })

  // Create some folders for pro user
  const proFolder1 = await prisma.folder.create({
    data: { name: 'โปรเจกต์ A', order: 0, userId: proUser.id },
  })
  await prisma.folder.create({
    data: { name: 'ไอเดีย', order: 1, userId: proUser.id },
  })
  await prisma.note.create({
    data: {
      title: 'โน้ตของสมาชิกโปร',
      content: 'สมาชิกโปรสามารถสร้างได้มากกว่า 50 โฟลเดอร์!',
      folderId: proFolder1.id, userId: proUser.id, pinned: true, order: 0,
    },
  })

  // Root-level notes (no user - for guest browsing)
  await prisma.note.create({
    data: {
      title: 'ยินดีต้อนรับ! 🎉',
      content: 'ยินดีต้อนรับสู่ Note App\n\nแอปจดโน้ตออนไลน์ที่สามารถใช้งานได้ฟรี\n\n✨ ฟีเจอร์:\n- จัดการโฟลเดอร์และโน้ต\n- ปักหมุดโน้ตสำคัญ\n- 7 ธีมสวยงาม\n- ระบบสมาชิก (ฟรี/โปร/พรีเมียม)',
      folderId: null, userId: null, pinned: true, order: 0,
    },
  })
  await prisma.note.create({
    data: {
      title: 'เข้าสู่ระบบเพื่อเริ่มต้น',
      content: 'บัญชีทดสอบ:\n📧 test@test.com\n🔑 password123\n\nหรือสมัครใหม่ได้เลย!',
      folderId: null, userId: null, pinned: true, order: 1,
    },
  })

  console.log('✅ Sample data created successfully!')
  console.log(`📧 Test accounts:`)
  console.log(`   Free: test@test.com / password123`)
  console.log(`   Pro:  pro@test.com / password123`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
