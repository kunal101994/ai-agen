import Conversation from '../models/Conversation.js';

// GET /api/conversations
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find()
      .select('title createdAt updatedAt model messages')
      .sort({ updatedAt: -1 })
      .limit(50);

    const list = conversations.map((c) => ({
      _id: c._id,
      title: c.title,
      model: c.model,
      messageCount: c.messages.filter((m) => m.role !== 'tool').length,
      lastMessage: c.messages.filter((m) => m.role === 'user').slice(-1)[0]?.content?.slice(0, 80),
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));

    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/conversations/:id
export const getConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/conversations
export const createConversation = async (req, res) => {
  try {
    const { title = 'New Conversation', model = 'gpt-4o-mini' } = req.body;
    const conversation = new Conversation({ title, model, messages: [] });
    await conversation.save();
    res.status(201).json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PATCH /api/conversations/:id
export const updateConversation = async (req, res) => {
  try {
    const { title } = req.body;
    const conversation = await Conversation.findByIdAndUpdate(
      req.params.id,
      { title },
      { new: true }
    );
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/conversations/:id
export const deleteConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findByIdAndDelete(req.params.id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

