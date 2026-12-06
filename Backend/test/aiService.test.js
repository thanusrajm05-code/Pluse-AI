import assert from 'node:assert/strict'
import test from 'node:test'
import { generateAiText, readAiModel } from '../services/aiService.js'

test('AI model selection accepts configured models and rejects arbitrary values', () => {
  assert.equal(readAiModel(undefined), 'openai/gpt-oss-20b')
  assert.equal(readAiModel('openai/gpt-oss-120b'), 'openai/gpt-oss-120b')
  assert.throws(() => readAiModel('untrusted/model'), { status: 400 })
})

test('AI text generation keeps provider credentials server-side and returns validated text', async () => {
  const previousKey = process.env.GROQ_API_KEY
  const originalFetch = globalThis.fetch
  let request
  process.env.GROQ_API_KEY = 'test-server-key'
  globalThis.fetch = async (url, options) => {
    request = { url, options }
    return {
      ok: true,
      async json() {
        return { choices: [{ message: { content: ' A concise summary. ' } }] }
      },
    }
  }

  try {
    const text = await generateAiText({
      model: 'openai/gpt-oss-20b',
      systemPrompt: 'Summarize.',
      userPrompt: 'A task.',
      maxTokens: 100,
    })
    assert.equal(text, 'A concise summary.')
    assert.equal(request.url, 'https://api.groq.com/openai/v1/chat/completions')
    assert.equal(request.options.headers.Authorization, 'Bearer test-server-key')
    assert.equal(JSON.parse(request.options.body).stream, undefined)
  } finally {
    globalThis.fetch = originalFetch
    if (previousKey === undefined) delete process.env.GROQ_API_KEY
    else process.env.GROQ_API_KEY = previousKey
  }
})

test('AI requests fail explicitly when the server key is not configured', async () => {
  const previousKey = process.env.GROQ_API_KEY
  delete process.env.GROQ_API_KEY
  try {
    await assert.rejects(
      generateAiText({
        model: 'openai/gpt-oss-20b',
        systemPrompt: 'Summarize.',
        userPrompt: 'A task.',
        maxTokens: 100,
      }),
      { status: 503 },
    )
  } finally {
    if (previousKey !== undefined) process.env.GROQ_API_KEY = previousKey
  }
})
