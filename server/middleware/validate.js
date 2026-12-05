const validate = (schemas) => (req, res, next) => {
  const validated = {}

  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) {
      continue
    }

    const result = schemas[key].safeParse(req[key] ?? {})

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(', ')
      return res.status(400).json({ message })
    }

    validated[key] = result.data
  }

  req.validated = validated
  next()
}

export default validate
