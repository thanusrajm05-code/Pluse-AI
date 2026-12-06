import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { generateInsights, summarizeTask } from '../controllers/aiController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
const aiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'AI requests are limited to 10 per minute. Please try again shortly.' },
})

router.use(requireAuth, aiRateLimit)
router.post('/tasks/:id/summarize', summarizeTask)
router.post('/insights', generateInsights)

export default router
