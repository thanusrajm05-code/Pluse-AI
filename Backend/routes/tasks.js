import { Router } from 'express'
import multer from 'multer'
import mongoose from 'mongoose'
import Task from '../models/Task.js'
import { deleteTaskImages, uploadTaskImage } from '../lib/cloudinary.js'
import {
  readObjectBody,
  requireStringFields,
  validateId,
} from '../lib/request.js'

const router = Router()
const maxImageSize = 5 * 1024 * 1024
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxImageSize, files: 5 },
  fileFilter(req, file, callback) {
    if (!file.mimetype.startsWith('image/')) {
      const error = new Error('Only image attachments are allowed.')
      error.status = 400
      callback(error)
      return
    }
    callback(null, true)
  },
})
const fields = ['title', 'description', 'priority', 'dueDate', 'assignee', 'completed', 'user']
const stringFields = ['title', 'description', 'priority', 'dueDate', 'assignee', 'user']

async function uploadTaskImages(files) {
  const assets = []
  try {
    for (const file of files) {
      assets.push(await uploadTaskImage(file))
    }
  } catch (error) {
    await deleteTaskImages(assets)
    throw error
  }
  return assets
}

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

router.post('/', upload.array('attachments', 5), async (req, res) => {
  const taskData = readTaskBody(req.body, ['title'])
  const assets = await uploadTaskImages(req.files || [])
  try {
    const task = await Task.create({
      ...taskData,
      attachments: assets.map(({ url }) => url),
    })
    res.status(201).json({ data: task })
  } catch (error) {
    await deleteTaskImages(assets)
    throw error
  }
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
