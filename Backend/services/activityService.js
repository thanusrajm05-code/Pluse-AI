import ActivityEvent from '../models/ActivityEvent.js'

export async function recordTaskActivity(req, task, action) {
  const targetUser = task.user || req.user._id
  const activity = await ActivityEvent.create({
    action,
    taskId: task._id,
    taskTitle: task.title,
    actor: req.user._id,
    actorName: req.user.name,
    targetUser,
  })
  const io = req.app.get('io')
  if (io) {
    const rooms = new Set([
      `user:${req.user._id}`,
      `user:${targetUser}`,
      'admins',
    ])
    io.to([...rooms]).emit('activity:created', activity.toObject())
  }
  return activity
}
