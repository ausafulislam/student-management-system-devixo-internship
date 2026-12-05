import mongoose from 'mongoose'
import { env } from '../config/env.js'
import User from '../models/User.js'
import Student from '../models/Student.js'
import generateStudentId from './generateStudentId.js'
import { createLinkedStudentAccount } from './studentAccount.js'

const demoStudents = [
  {
    name: 'Aisha Khan',
    email: 'aisha.khan@educloud.test',
    course: 'Computer Science',
    phone: '+15550100001',
    address: '12 Cedar Street, Springfield',
    status: 'active',
  },
  {
    name: 'Rohan Mehta',
    email: 'rohan.mehta@educloud.test',
    course: 'Mathematics',
    phone: '+15550100002',
    address: '48 Oak Avenue, Riverdale',
    status: 'active',
  },
  {
    name: 'Sara Ali',
    email: 'sara.ali@educloud.test',
    course: 'Physics',
    phone: '+15550100003',
    address: '7 Maple Road, Hillview',
    status: 'active',
  },
  {
    name: 'David Lee',
    email: 'david.lee@educloud.test',
    course: 'Business Administration',
    phone: '+15550100004',
    address: '230 Pine Lane, Lakeside',
    status: 'inactive',
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@educloud.test',
    course: 'Graphic Design',
    phone: '+15550100005',
    address: '91 Birch Boulevard, Westend',
    status: 'active',
  },
]

const run = async () => {
  const required = [
    'SEED_ADMIN_NAME',
    'SEED_ADMIN_EMAIL',
    'SEED_ADMIN_PASSWORD',
  ]
  const missing = required.filter((key) => !process.env[key])

  if (missing.length > 0) {
    throw new Error(`Missing seed environment variables: ${missing.join(', ')}`)
  }

  const adminName = process.env.SEED_ADMIN_NAME.trim()
  const adminEmail = process.env.SEED_ADMIN_EMAIL.trim().toLowerCase()
  const adminPassword = process.env.SEED_ADMIN_PASSWORD

  if (adminName.length < 2) {
    throw new Error('SEED_ADMIN_NAME must be at least 2 characters')
  }

  if (!/^\S+@\S+\.\S+$/.test(adminEmail)) {
    throw new Error('SEED_ADMIN_EMAIL must be a valid email')
  }

  if (adminPassword.length < 8) {
    throw new Error(
      `SEED_ADMIN_PASSWORD must be at least 8 characters (parsed ${adminPassword.length}). If it contains #, wrap the value in single quotes in server/.env`
    )
  }

  await mongoose.connect(env.MONGODB_URL, {
    serverSelectionTimeoutMS: 10000,
  })

  console.log(`MongoDB connected: ${mongoose.connection.host}`)

  let admin = await User.findOne({ email: adminEmail })

  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      passwordSet: true,
    })
    console.log(`Created admin: ${admin.email}`)
  } else if (admin.role !== 'admin') {
    admin.role = 'admin'
    admin.passwordSet = true
    await admin.save()
    console.log(`Promoted existing user to admin: ${admin.email}`)
    console.log('Existing password was kept unchanged')
  } else {
    console.log(`Admin already exists: ${admin.email}`)
  }

  let created = 0
  let linked = 0
  let skipped = 0

  for (const demo of demoStudents) {
    let student = await Student.findOne({ email: demo.email })

    if (!student) {
      const studentId = await generateStudentId()
      student = await Student.create({
        ...demo,
        studentId,
        createdBy: admin._id,
      })
      await createLinkedStudentAccount({ student })
      created++
      continue
    }

    const hasAccount = student.user
      ? await User.exists({ _id: student.user })
      : await User.exists({ student: student._id })

    if (!hasAccount) {
      await createLinkedStudentAccount({ student })
      linked++
    } else {
      skipped++
    }
  }

  console.log(
    `Demo students created: ${created}, linked accounts added: ${linked}, skipped: ${skipped}`
  )
}

try {
  await run()
} catch (error) {
  console.error(`Seed failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
