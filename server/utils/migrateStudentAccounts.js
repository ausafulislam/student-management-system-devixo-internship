import mongoose from 'mongoose'
import { env } from '../config/env.js'
import User from '../models/User.js'
import Student from '../models/Student.js'
import { createLinkedStudentAccount } from './studentAccount.js'
import { toStudentUsername } from './studentUsername.js'

const args = new Set(process.argv.slice(2))
const apply = args.has('--apply')

const run = async () => {
  await mongoose.connect(env.MONGODB_URL, {
    serverSelectionTimeoutMS: 10000,
  })

  console.log(
    `[migrateStudentAccounts] Connected (${mongoose.connection.host}) - mode: ${
      apply ? 'APPLY' : 'DRY-RUN'
    }`
  )

  // 1. Rename legacy 'user' role accounts to 'student'
  const legacyUsers = await User.find({ role: 'user' }).select('name email role student')
  console.log(`Legacy role='user' accounts found: ${legacyUsers.length}`)

  let renamedRoles = 0
  if (apply && legacyUsers.length > 0) {
    const result = await User.updateMany({ role: 'user' }, { $set: { role: 'student' } })
    renamedRoles = result.modifiedCount || 0
  }

  // 2. Link or create student login accounts for students without one
  const students = await Student.find().select('studentId name email user')
  let missingAccountCount = 0
  let createdOrLinkedCount = 0

  for (const student of students) {
    let linkedUser = student.user
      ? await User.findById(student.user)
      : await User.findOne({ student: student._id })

    if (linkedUser) {
      if (!student.user && apply) {
        student.user = linkedUser._id
        await student.save()
        createdOrLinkedCount++
      }
      continue
    }

    missingAccountCount++
    const expectedUsername = toStudentUsername(student.studentId)
    console.log(
      `[student missing account] ${student.studentId} (${student.name}) -> ${expectedUsername} (passwordSet: false)`
    )

    if (apply) {
      await createLinkedStudentAccount({ student })
      createdOrLinkedCount++
    }
  }

  // 3. Report orphan non-admin user accounts without deleting them
  const nonAdminUsers = await User.find({ role: { $ne: 'admin' } }).select(
    'name email username role student'
  )
  const orphans = []

  for (const u of nonAdminUsers) {
    const matchedStudent = u.student
      ? await Student.exists({ _id: u.student })
      : await Student.exists({ user: u._id })
    if (!matchedStudent) {
      orphans.push(u)
    }
  }

  console.log(`Orphan non-admin users reported (not deleted): ${orphans.length}`)
  for (const orphan of orphans) {
    console.log(
      `[orphan] _id=${orphan._id} role=${orphan.role} email=${orphan.email || 'none'} username=${orphan.username || 'none'}`
    )
  }

  console.log(
    `Summary (${apply ? 'applied' : 'dry-run'}): legacyRoles=${legacyUsers.length}${
      apply ? ` (renamed=${renamedRoles})` : ''
    }, studentsNeedingAccount=${missingAccountCount}${
      apply ? ` (linkedOrCreated=${createdOrLinkedCount})` : ''
    }, orphans=${orphans.length}`
  )
}

try {
  await run()
} catch (error) {
  console.error(`Migration failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
