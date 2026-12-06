import ActivityEvent from '../models/ActivityEvent.js'

export async function listActivity(req, res) {
  const filter = req.user.role === 'admin' ? {} : { targetUser: req.user._id }
  const events = await ActivityEvent.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()
  res.json({ data: events })
}
