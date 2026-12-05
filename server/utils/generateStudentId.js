import Counter from '../models/Counter.js'

const generateStudentId = async () => {
  const year = new Date().getUTCFullYear()

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const counter = await Counter.findOneAndUpdate(
        { year },
        { $inc: { seq: 1 } },
        { returnDocument: 'after', upsert: true }
      )

      return `STU-${year}-${String(counter.seq).padStart(4, '0')}`
    } catch (error) {
      if (error.code !== 11000 || attempt === 2) {
        throw error
      }
    }
  }

  throw new Error('Failed to generate student ID')
}

export default generateStudentId
