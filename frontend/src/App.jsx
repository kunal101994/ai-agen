import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import {
  getConversations,
  deleteConversation,
  updateConversation,
} from "./services/api.js";

export default function App() {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const { data } = await getConversations();
      setConversations(data);
    } catch (err) {
      console.error("Failed to load conversations", err);
    }
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
  };

  const handleSelectConversation = (id) => {
    setActiveConversationId(id);
  };

  const handleConversationCreated = (conv) => {
    setConversations((prev) => [conv, ...prev]);
    setActiveConversationId(conv._id);
  };

  const handleConversationUpdated = async () => {
    await loadConversations();
  };

  const handleDeleteConversation = async (id) => {
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (activeConversationId === id) setActiveConversationId(null);
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleRenameConversation = async (id, title) => {
    try {
      await updateConversation(id, { title });
      setConversations((prev) =>
        prev.map((c) => (c._id === id ? { ...c, title } : c)),
      );
    } catch (err) {
      console.error("Failed to rename", err);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f0f0f]">
      <Sidebar
        conversations={conversations}
        activeId={activeConversationId}
        onSelect={handleSelectConversation}
        onNew={handleNewChat}
        onDelete={handleDeleteConversation}
        onRename={handleRenameConversation}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
      />
      <div className="flex-1 min-w-0">
        <ChatPage
          conversationId={activeConversationId}
          onConversationCreated={handleConversationCreated}
          onConversationUpdated={handleConversationUpdated}
        />
      </div>
    </div>
  );
}
