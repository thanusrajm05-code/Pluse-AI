import { Router } from 'express'
import mongoose from 'mongoose'
import Task from '../models/Task.js'
import {
  readObjectBody,
  requireStringFields,
  validateId,
} from '../lib/request.js'

const router = Router()
const fields = ['title', 'description', 'priority', 'dueDate', 'assignee', 'completed', 'user']
const stringFields = ['title', 'description', 'priority', 'dueDate', 'assignee', 'user']

function readTaskBody(body, requiredFields = []) {
  const data = readObjectBody(body, fields, requiredFields)
  requireStringFields(data, stringFields)

  if ('dueDate' in data && data.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate)) {
    const error = new Error('dueDate must use the YYYY-MM-DD format.')
    error.status = 400
    throw error
  }

  if ('user' in data && data.user) {
    validateId(data.user)
    data.user = new mongoose.Types.ObjectId(data.user)
  }

  return data
}

router.get('/', async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 }).lean()
  res.json({ data: tasks })
})

router.post('/', async (req, res) => {
  const task = await Task.create(readTaskBody(req.body, ['title']))
  res.status(201).json({ data: task })
})

router.get('/:id', async (req, res) => {
  validateId(req.params.id)
  const task = await Task.findById(req.params.id).lean()
  if (!task) {
    const error = new Error('Task not found.')
    error.status = 404
    throw error
  }
  res.json({ data: task })
})

router.patch('/:id', async (req, res) => {
  validateId(req.params.id)
  const data = readTaskBody(req.body)
  if (Object.keys(data).length === 0) {
    const error = new Error('Provide at least one task field to update.')
    error.status = 400
    throw error
  }

  const task = await Task.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
    context: 'query',
  }).lean()
  if (!task) {
    const error = new Error('Task not found.')
    error.status = 404
    throw error
  }
  res.json({ data: task })
})

router.delete('/:id', async (req, res) => {
  validateId(req.params.id)
  const task = await Task.findByIdAndDelete(req.params.id)
  if (!task) {
    const error = new Error('Task not found.')
    error.status = 404
    throw error
  }
  res.status(204).end()
})

export default router
