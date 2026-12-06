import { Router } from 'express'
import { listChatUsers, listConversation } from '../controllers/chatController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)
router.get('/users', listChatUsers)
router.get('/:userId/messages', listConversation)

export default router
