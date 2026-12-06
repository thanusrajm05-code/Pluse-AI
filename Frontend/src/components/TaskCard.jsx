import { CalendarDays, Check, Circle, MoreHorizontal, Sparkles } from 'lucide-react'

export default function TaskCard({ task, onToggle, onSummarize, summarizing = false }) {
  return (
    <article className={`task-card ${task.completed ? 'is-completed' : ''}`}>
      <button
        className={`task-check ${task.completed ? 'checked' : ''}`}
        onClick={onToggle}
        aria-label={task.completed ? `Mark ${task.title} as in progress` : `Complete ${task.title}`}
      >
        {task.completed ? <Check size={13} strokeWidth={2.5} /> : <Circle size={19} strokeWidth={1.5} />}
      </button>
      <div className="task-main">
        <h3>{task.title}</h3>
        <p>{task.description}</p>
        <div className="task-meta">
          <span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority} priority</span>
          <span className="task-due"><CalendarDays size={13} />{task.dueDate}</span>
        </div>
        {task.summary && <p className="task-summary">{task.summary}</p>}
        {task.attachments?.length > 0 && (
          <div className="task-attachments" aria-label="Task attachments">
            {task.attachments.map((url, index) => (
              <a href={url} key={url} target="_blank" rel="noopener noreferrer" aria-label={`Open image attachment ${index + 1}`}>
                <img src={url} alt={`${task.title} attachment ${index + 1}`} loading="lazy" />
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="task-assignee">
        <span className={`assignee-avatar avatar-${task.color}`}>{task.initials}</span>
        <span>{task.assignee}</span>
      </div>
      <button className="task-menu" aria-label={`More options for ${task.title}`}><MoreHorizontal size={19} /></button>
      <button
        className="task-summarize"
        onClick={onSummarize}
        disabled={summarizing}
        aria-label={`${task.summary ? 'Refresh' : 'Generate'} AI summary for ${task.title}`}
      >
        <Sparkles size={15} />
        {summarizing ? 'Summarizing...' : task.summary ? 'Refresh summary' : 'Summarize'}
      </button>
    </article>
  )
}
