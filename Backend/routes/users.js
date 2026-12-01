import { Router } from 'express'
import User from '../models/User.js'
import {
  readObjectBody,
  requireStringFields,
  validateId,
} from '../lib/request.js'

const router = Router()
const fields = ['name', 'email']

function readUserBody(body, requiredFields = []) {
  const data = readObjectBody(body, fields, requiredFields)
  requireStringFields(data, fields)
  if ('email' in data) {
    data.email = data.email.toLowerCase()
  }
  return data
}

router.get('/', async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean()
  res.json({ data: users })
})

router.post('/', async (req, res) => {
  const user = await User.create(readUserBody(req.body, fields))
  res.status(201).json({ data: user })
})

router.get('/:id', async (req, res) => {
  validateId(req.params.id)
  const user = await User.findById(req.params.id).lean()
  if (!user) {
    const error = new Error('User not found.')
    error.status = 404
    throw error
  }
  res.json({ data: user })
})

router.patch('/:id', async (req, res) => {
  validateId(req.params.id)
  const data = readUserBody(req.body)
  if (Object.keys(data).length === 0) {
    const error = new Error('Provide at least one user field to update.')
    error.status = 400
    throw error
  }

  const user = await User.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
    context: 'query',
  }).lean()
  if (!user) {
    const error = new Error('User not found.')
    error.status = 404
    throw error
  }
  res.json({ data: user })
})

router.delete('/:id', async (req, res) => {
  validateId(req.params.id)
  const user = await User.findByIdAndDelete(req.params.id)
  if (!user) {
    const error = new Error('User not found.')
    error.status = 404
    throw error
  }
  res.status(204).end()
})

export default router
