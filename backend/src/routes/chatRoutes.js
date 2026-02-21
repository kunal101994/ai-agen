import express from 'express';
import { streamChat, sendMessage } from '../controllers/chatController.js';

const router = express.Router();

// Stream response (SSE)
router.post('/stream/:conversationId', streamChat);

// Regular response
router.post('/:conversationId', sendMessage);

export default router;

