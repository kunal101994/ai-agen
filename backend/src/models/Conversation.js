import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'tool', 'system'],
    required: true,
  },
  content: {
    type: String,
    default: '',
  },
  toolCalls: [
    {
      id: String,
      type: String,
      function: {
        name: String,
        arguments: String,
      },
    },
  ],
  toolCallId: String,
  toolName: String,
  toolResult: mongoose.Schema.Types.Mixed,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const conversationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: 'New Conversation',
    },
    messages: [messageSchema],
    model: {
      type: String,
      default: 'gpt-4o-mini',
    },
    totalTokens: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Conversation = mongoose.model('Conversation', conversationSchema);
export default Conversation;

