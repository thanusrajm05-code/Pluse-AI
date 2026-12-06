import ChatMessage from '../models/ChatMessage.js'
import User from '../models/User.js'
import { validateId } from '../middleware/request.js'

export async function listChatUsers(req, res) {
  const users = await User.find({ _id: { $ne: req.user._id } })
    .select('_id name role')
    .sort({ name: 1 })
    .lean()
  res.json({
    data: users.map((user) => ({
      id: String(user._id),
      name: user.name,
      role: user.role,
    })),
  })
}

export async function listConversation(req, res) {
  validateId(req.params.userId)
  const recipient = await User.findById(req.params.userId).select('_id').lean()
  if (!recipient) {
    const error = new Error('User not found.')
    error.status = 404
    throw error
  }

  const messages = await ChatMessage.find({
    $or: [
      { sender: req.user._id, recipient: recipient._id },
      { sender: recipient._id, recipient: req.user._id },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()

  res.json({ data: messages.reverse() })
}
