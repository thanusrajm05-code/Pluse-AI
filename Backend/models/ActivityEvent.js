import mongoose from 'mongoose'

const activityEventSchema = new mongoose.Schema({
  action: {
    type: String,
    enum: ['created', 'updated', 'completed', 'reopened', 'deleted'],
    required: true,
  },
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  taskTitle: {
    type: String,
    required: true,
    maxlength: 80,
  },
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  actorName: {
    type: String,
    required: true,
    maxlength: 80,
  },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
  strict: 'throw',
})

export default mongoose.model('ActivityEvent', activityEventSchema)
