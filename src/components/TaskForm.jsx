import { useState } from 'react'
import { z } from 'zod'
import { CalendarDays, Check, ChevronDown, X } from 'lucide-react'

const taskSchema = z.object({
  title: z.string().trim().min(3, 'Add a title with at least 3 characters.').max(80, 'Keep the title under 80 characters.'),
  description: z.string().trim().max(280, 'Keep the description under 280 characters.'),
  priority: z.enum(['Low', 'Medium', 'High']),
  dueDate: z.string().date('Choose a valid due date.'),
  assignee: z.enum(['You', 'Alex Morgan']),
}).strict()

function localDateValue() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function TaskForm({ onClose, onSubmit }) {
  const [values, setValues] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: localDateValue(),
    assignee: 'You',
  })
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const result = taskSchema.safeParse(values)
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])))
      return
    }

    const date = new Date(`${result.data.dueDate}T12:00:00`)
    const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    onSubmit({ ...result.data, dueDate: formattedDate })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div><span className="modal-kicker">YOUR WORKSPACE</span><h2 id="task-modal-title">Create a task</h2><p>Break down your next great idea.</p></div>
          <button className="modal-close" onClick={onClose} aria-label="Close form"><X size={19} /></button>
        </div>
        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            <span>Task name <b>*</b></span>
            <input autoFocus name="title" value={values.title} onChange={handleChange} placeholder="e.g. Plan the product launch" maxLength={80} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} />
            {errors.title && <small className="field-error" id="title-error">{errors.title}</small>}
          </label>
          <label className="form-field">
            <span>Description <small>Optional</small></span>
            <textarea name="description" rows={3} value={values.description} onChange={handleChange} placeholder="Add a few details to help your team..." maxLength={280} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'description-error' : undefined} />
            <span className="field-foot">{errors.description ? <small className="field-error" id="description-error">{errors.description}</small> : <span />}<small>{values.description.length}/280</small></span>
          </label>
          <div className="form-row">
            <label className="form-field">
              <span>Priority</span>
              <span className="select-wrap"><select name="priority" value={values.priority} onChange={handleChange}><option>Low</option><option>Medium</option><option>High</option></select><ChevronDown size={15} /></span>
            </label>
            <label className="form-field">
              <span>Due date</span>
              <span className="date-wrap"><input name="dueDate" type="date" value={values.dueDate} onChange={handleChange} aria-invalid={Boolean(errors.dueDate)} /><CalendarDays size={15} /></span>
              {errors.dueDate && <small className="field-error">{errors.dueDate}</small>}
            </label>
          </div>
          <label className="form-field">
            <span>Assign to</span>
            <span className="select-wrap"><select name="assignee" value={values.assignee} onChange={handleChange}><option>You</option><option>Alex Morgan</option></select><ChevronDown size={15} /></span>
          </label>
          {errors.form && <p className="field-error">{errors.form}</p>}
          <div className="form-actions"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button"><Check size={16} /> Create task</button></div>
        </form>
      </section>
    </div>
  )
}
