const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || ''

async function readResponse(response) {
  const result = await response.json()
  if (!response.ok) {
    const error = new Error(result.error || 'The AI request failed.')
    error.status = response.status
    throw error
  }
  return result.data
}

export async function generateWorkspaceInsights({ model, signal } = {}) {
  const response = await fetch(`${apiBaseUrl}/api/ai/insights`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model }),
    signal,
  })
  return readResponse(response)
}

export async function summarizeTask(taskId, model) {
  const response = await fetch(`${apiBaseUrl}/api/ai/tasks/${taskId}/summarize`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model }),
  })
  return readResponse(response)
}
