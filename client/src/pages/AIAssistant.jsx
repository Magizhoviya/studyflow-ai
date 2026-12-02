import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  User,
  Trash2,
  Copy,
  Check,
  Code,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { aiService } from '../services/aiService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/ui/Button.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';

export const AIAssistant = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const getWelcomeMessage = () => {
    const subjs = user?.subjects || ['Python', 'DSA', 'SQL'];
    return `### Welcome to StudyFlow AI Assistant! 👋\n\nI'm your personalized technical mentor for **${user?.goal || 'your learning goals'}**.\n\nAsk me anything about:\n${subjs.map((s) => `- **${s}** concepts, practical code patterns, bugs & interview drills`).join('\n')}\n\nWhat would you like to master today?`;
  };

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: getWelcomeMessage(),
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);

  const getDynamicQuickChips = () => {
    const subjs = user?.subjects || ['Python', 'DSA', 'SQL'];
    const chips = [];
    if (subjs[0]) chips.push(`Explain ${subjs[0]} core fundamentals simply with code`);
    if (subjs[1]) chips.push(`Top 3 interview questions & answers in ${subjs[1]}`);
    if (subjs[2]) chips.push(`Common pitfalls & debugging tips in ${subjs[2]}`);
    chips.push(`How do I prepare for "${user?.goal || 'technical placements'}" effectively?`);
    chips.push(`Give me a hands-on problem solving drill for ${subjs[0] || 'programming'}`);
    return chips;
  };

  const quickChips = getDynamicQuickChips();


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const question = (textToSend || inputPrompt).trim();
    if (!question || loading) return;

    const userMsgId = Date.now().toString();
    const newUserMsg = { id: userMsgId, role: 'user', content: question };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputPrompt('');
    setLoading(true);

    try {
      const res = await aiService.askAssistant(question, messages);
      if (res && res.data && res.data.answer) {
        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: res.data.answer,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch (err) {
      error(err.message || 'Failed to get answer from AI Assistant');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Conversation reset. Ask me anything about your current study topics!`,
      },
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            <Bot size={16} /> Pedagogical AI Mentor
          </div>
          <h2 className="page-header-title">StudyFlow Assistant</h2>
          <p className="page-header-subtitle">
            Crisp conceptual explanations, code snippets, and interview preparation drills.
          </p>
        </div>

        <div className="page-header-actions">
          <Button variant="ghost" size="sm" icon={Trash2} onClick={handleClearChat}>
            Clear Chat
          </Button>
        </div>
      </div>

      {/* Suggested Prompt Chips */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '0.75rem',
          marginBottom: '0.75rem',
        }}
      >
        {quickChips.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(chip)}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-default)',
              color: 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              transition: 'all 0.15s ease',
            }}
          >
            <Sparkles size={12} color="var(--primary)" />
            {chip}
          </button>
        ))}
      </div>

      {/* Messages Conversation Container */}
      <div
        className="glass-panel"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          marginBottom: '1rem',
        }}
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
                flexDirection: isUser ? 'row-reverse' : 'row',
              }}
            >
              {/* Avatar */}
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: isUser
                    ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
                    : 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  flexShrink: 0,
                }}
              >
                {isUser ? <User size={18} /> : <Bot size={18} />}
              </div>

              {/* Bubble */}
              <div
                style={{
                  maxWidth: '75%',
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: isUser ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                  color: isUser ? '#ffffff' : 'var(--text-primary)',
                  border: isUser ? 'none' : '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    fontSize: '0.925rem',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit',
                  }}
                >
                  {msg.content}
                </div>

                {!isUser && (
                  <button
                    onClick={() => handleCopy(msg.id, msg.content)}
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      color: 'var(--text-muted)',
                      padding: '4px',
                      display: 'flex',
                    }}
                    title="Copy to clipboard"
                  >
                    {copiedId === msg.id ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}
            >
              <Bot size={18} />
            </div>
            <div
              style={{
                padding: '0.75rem 1.25rem',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                color: 'var(--primary)',
              }}
            >
              <Sparkles size={16} className="animate-spin" />
              <span>StudyFlow Assistant is analyzing and drafting explanation...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
        }}
      >
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            className="form-input"
            style={{
              padding: '0.875rem 1.25rem',
              borderRadius: 'var(--radius-xl)',
              fontSize: '0.925rem',
            }}
            placeholder="Ask a technical question (e.g. 'Explain useCallback vs useMemo with a code example')..."
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            disabled={loading}
          />
        </div>

        <Button
          variant="primary"
          type="submit"
          size="lg"
          icon={Send}
          isLoading={loading}
          disabled={!inputPrompt.trim()}
          style={{ borderRadius: 'var(--radius-xl)' }}
        >
          Send
        </Button>
      </form>
    </div>
  );
};

export default AIAssistant;
