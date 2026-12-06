import Task from '../models/Task.js'
import { readObjectBody, validateId } from '../middleware/request.js'
import { generateAiText, readAiModel } from '../services/aiService.js'

function taskAccessFilter(user) {
  return user.role === 'admin' ? {} : { user: user._id }
}

function requestedModel(req) {
  const data = readObjectBody(req.body, ['model'])
  return readAiModel(data.model)
}

export async function summarizeTask(req, res) {
  validateId(req.params.id)
  const task = await Task.findOne({
    _id: req.params.id,
    ...taskAccessFilter(req.user),
  })
  if (!task) {
    const error = new Error('Task not found.')
    error.status = 404
    throw error
  }

  const summary = await generateAiText({
    model: requestedModel(req),
    systemPrompt: 'Summarize the task in one concise sentence. Do not invent details.',
    userPrompt: `Task title: ${task.title}\nTask description: ${task.description || 'No description provided.'}\nPriority: ${task.priority}\nStatus: ${task.completed ? 'Completed' : 'Open'}`,
    maxTokens: 120,
  })
  task.summary = summary
  await task.save()
  res.json({ data: task })
}

export async function generateInsights(req, res) {
  const tasks = await Task.find(taskAccessFilter(req.user))
    .select('title description priority assignee completed')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()
  const taskSummary = tasks
    .map((task) => `- [${task.completed ? 'Done' : 'Open'}] (${task.priority}) ${task.title}: ${task.description || 'No description'} (Assignee: ${task.assignee || 'Unassigned'})`)
    .join('\n')
  const insights = await generateAiText({
    model: requestedModel(req),
    systemPrompt: 'You are PulseWorks AI, a concise workspace productivity assistant. Give three short, actionable bullet points based only on the provided tasks. Format each as "- **Topic:** action".',
    userPrompt: `Current workspace tasks:\n${taskSummary || 'No tasks yet.'}`,
    maxTokens: 400,
  })
  res.json({ data: { insights } })
}
