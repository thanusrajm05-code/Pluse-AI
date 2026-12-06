const defaultModel = 'openai/gpt-oss-20b'
const allowedModels = new Set([
  defaultModel,
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
])
const endpoint = 'https://api.groq.com/openai/v1/chat/completions'

export function readAiModel(value) {
  if (value === undefined) return defaultModel
  if (typeof value !== 'string' || !allowedModels.has(value)) {
    const error = new Error('Choose a supported AI model.')
    error.status = 400
    throw error
  }
  return value
}

export async function generateAiText({ model, systemPrompt, userPrompt, maxTokens }) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey || !apiKey.trim()) {
    const error = new Error('AI summarization is not configured on the server.')
    error.status = 503
    throw error
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 20000)

  try {
    let response
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: maxTokens,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      })
    } catch (error) {
      if (error.name === 'AbortError') {
        const timeoutError = new Error('The AI request timed out. Please try again.')
        timeoutError.status = 504
        throw timeoutError
      }
      console.error('Unable to reach the AI provider:', error)
      const providerError = new Error('The AI provider is temporarily unavailable.')
      providerError.status = 502
      throw providerError
    }

    if (!response.ok) {
      console.error(`AI provider returned HTTP ${response.status}.`)
      const error = new Error('The AI provider could not complete this request.')
      error.status = 502
      throw error
    }

    let result
    try {
      result = await response.json()
    } catch (error) {
      console.error('AI provider returned an invalid response:', error)
      const providerError = new Error('The AI provider returned an invalid response.')
      providerError.status = 502
      throw providerError
    }
    const content = result?.choices?.[0]?.message?.content
    if (typeof content !== 'string' || !content.trim()) {
      const error = new Error('The AI provider returned an empty response.')
      error.status = 502
      throw error
    }
    return content.trim().slice(0, 1000)
  } finally {
    clearTimeout(timeoutId)
  }
}
