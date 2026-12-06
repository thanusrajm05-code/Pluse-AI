import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || ''

async function readApiResponse(response) {
  const result = await response.json()
  if (!response.ok) {
    const error = new Error(result.error || 'The request failed.')
    error.status = response.status
    throw error
  }
  return result.data
}

function addMessage(messages, message) {
  return messages.some((current) => current._id === message._id)
    ? messages
    : [...messages, message]
}

function activityDescription(event) {
  const actions = {
    created: 'created',
    updated: 'updated',
    completed: 'completed',
    reopened: 'reopened',
    deleted: 'deleted',
  }
  return `${event.actorName} ${actions[event.action] || 'updated'} “${event.taskTitle}”`
}

function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default function ActivityView({ user, socket, connected, realtimeError }) {
  const [activity, setActivity] = useState([])
  const [users, setUsers] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [messages, setMessages] = useState([])
  const [content, setContent] = useState('')
  const [unread, setUnread] = useState({})
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const selectedUserIdRef = useRef(selectedUserId)

  useEffect(() => {
    selectedUserIdRef.current = selectedUserId
  }, [selectedUserId])

  useEffect(() => {
    let active = true
    Promise.all([
      fetch(`${apiBaseUrl}/api/activity`, { credentials: 'include' }).then(readApiResponse),
      fetch(`${apiBaseUrl}/api/chat/users`, { credentials: 'include' }).then(readApiResponse),
    ])
      .then(([events, contacts]) => {
        if (!active) return
        setActivity(events)
        setUsers(contacts)
        setSelectedUserId(contacts[0]?.id || '')
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [user.id])

  useEffect(() => {
    if (!socket) return undefined
    function handleActivity(event) {
      setActivity((current) => [event, ...current.filter((item) => item._id !== event._id)].slice(0, 50))
    }
    function handleMessage(message) {
      const currentUserId = String(user.id)
      const senderId = String(message.sender)
      const recipientId = String(message.recipient)
      const otherUserId = senderId === currentUserId ? recipientId : senderId
      if (otherUserId === selectedUserIdRef.current) {
        setMessages((current) => addMessage(current, message))
      } else if (recipientId === currentUserId) {
        setUnread((current) => ({ ...current, [otherUserId]: (current[otherUserId] || 0) + 1 }))
      }
    }
    socket.on('activity:created', handleActivity)
    socket.on('chat:message', handleMessage)
    return () => {
      socket.off('activity:created', handleActivity)
      socket.off('chat:message', handleMessage)
    }
  }, [socket, user.id])

  useEffect(() => {
    if (!selectedUserId) return undefined
    let active = true
    fetch(`${apiBaseUrl}/api/chat/${selectedUserId}/messages`, { credentials: 'include' })
      .then(readApiResponse)
      .then((conversation) => {
        if (active) setMessages(conversation)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [selectedUserId])

  function sendMessage(event) {
    event.preventDefault()
    const messageContent = content.trim()
    if (!messageContent || !selectedUserId || !connected || !socket || sending) return

    setSending(true)
    setError('')
    socket.emit('chat:send', {
      recipientId: selectedUserId,
      content: messageContent,
    }, (response) => {
      setSending(false)
      if (!response?.success) {
        setError(response?.message || 'Unable to send the message.')
        return
      }
      setMessages((current) => addMessage(current, response.message))
      setContent('')
    })
  }

  return (
    <section className="activity-view">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">LIVE WORKSPACE</p>
          <h1>Activity &amp; messages</h1>
          <p className="welcome-subtitle">Follow task updates and chat with your team in real time.</p>
        </div>
        <span className={`live-status ${connected ? 'is-connected' : ''}`}>
          <i /> {connected ? 'Live' : 'Connecting'}
        </span>
      </div>

      {(error || realtimeError) && <p className="task-error" role="alert">{error || realtimeError}</p>}

      <div className="activity-grid">
        <section className="activity-panel" aria-labelledby="activity-feed-title">
          <div className="activity-panel-heading">
            <div><h2 id="activity-feed-title">Workspace activity</h2><p>Latest task changes visible to your account.</p></div>
          </div>
          {loading ? <p className="activity-empty">Loading activity...</p> : activity.length ? (
            <ol className="activity-feed">
              {activity.map((event) => (
                <li className="activity-entry" key={event._id}>
                  <span className="activity-marker" />
                  <div><p>{activityDescription(event)}</p><time dateTime={event.createdAt}>{formatTime(event.createdAt)}</time></div>
                </li>
              ))}
            </ol>
          ) : <p className="activity-empty">Task updates will appear here as your workspace changes.</p>}
        </section>

        <section className="activity-panel chat-panel" aria-labelledby="chat-title">
          <div className="activity-panel-heading">
            <div>
              <h2 id="chat-title">Team chat</h2>
              <p>{connected ? 'Messages are delivered live.' : 'Connect to send and receive messages.'}</p>
            </div>
          </div>
          {users.length ? (
            <>
              <label className="chat-contact-field">
                <span>Conversation</span>
                <select
                  value={selectedUserId}
                  onChange={(event) => {
                    setSelectedUserId(event.target.value)
                    setUnread((current) => ({ ...current, [event.target.value]: 0 }))
                  }}
                >
                  {users.map((contact) => (
                    <option value={contact.id} key={contact.id}>
                      {contact.name}{unread[contact.id] ? ` (${unread[contact.id]} new)` : ''}
                    </option>
                  ))}
                </select>
              </label>
              <div className="chat-messages" aria-live="polite">
                {messages.length ? messages.map((message) => {
                  const ownMessage = String(message.sender) === String(user.id)
                  const sender = ownMessage ? user.name : users.find((contact) => contact.id === String(message.sender))?.name || 'Team member'
                  return (
                    <article className={`chat-message ${ownMessage ? 'is-own-message' : ''}`} key={message._id}>
                      <strong>{sender}</strong>
                      <p>{message.content}</p>
                      <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                    </article>
                  )
                }) : <p className="activity-empty">No messages yet. Start the conversation.</p>}
              </div>
              <form className="chat-compose" onSubmit={sendMessage}>
                <input
                  aria-label="Message"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Write a message..."
                  maxLength={2000}
                />
                <button className="primary-button" type="submit" disabled={!connected || sending || !content.trim()}>
                  <Send size={15} /> {sending ? 'Sending' : 'Send'}
                </button>
              </form>
            </>
          ) : (
            <p className="activity-empty">{loading ? 'Loading team members...' : 'Invite another user to start a chat.'}</p>
          )}
        </section>
      </div>
    </section>
  )
}
