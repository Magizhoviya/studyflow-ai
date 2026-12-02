import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import { Plus, Trash2 } from 'lucide-react';

export const SubjectModal = ({ isOpen, onClose, onSave, subject = null }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [topics, setTopics] = useState([]);
  const [newTopicText, setNewTopicText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const predefinedColors = [
    '#6366f1', // Indigo
    '#8b5cf6', // Violet
    '#06b6d4', // Cyan
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#ec4899', // Pink
    '#3b82f6', // Blue
  ];

  useEffect(() => {
    if (subject) {
      setName(subject.name || '');
      setColor(subject.color || '#6366f1');
      setTopics(subject.topics ? [...subject.topics] : []);
    } else {
      setName('');
      setColor('#6366f1');
      setTopics([
        { name: 'Core Foundations & Setup', completed: false, estimatedMinutes: 45 },
        { name: 'Practical Hands-on Exercises', completed: false, estimatedMinutes: 60 },
      ]);
    }
  }, [subject, isOpen]);

  const handleAddTopic = () => {
    if (!newTopicText.trim()) return;
    setTopics((prev) => [
      ...prev,
      { name: newTopicText.trim(), completed: false, estimatedMinutes: 45 },
    ]);
    setNewTopicText('');
  };

  const handleRemoveTopic = (index) => {
    setTopics((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setIsSubmitting(true);
      await onSave({
        name: name.trim(),
        color,
        topics,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={subject ? 'Edit Subject' : 'Add New Subject'}
      subtitle="Track your curriculum, topics checklist, and study hours."
    >
      <form onSubmit={handleSubmit}>
        <Input
          label="Subject Name"
          placeholder="e.g. Next.js & Server Components"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="form-group">
          <label className="form-label">Subject Theme Accent</label>
          <div style={{ display: 'flex', gap: '0.625rem', alignItems: 'center', marginTop: '0.25rem' }}>
            {predefinedColors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: c,
                  border: color === c ? '3px solid #ffffff' : 'none',
                  boxShadow: color === c ? '0 0 0 2px ' + c : 'none',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease',
                }}
              />
            ))}
          </div>
        </div>

        {/* Topics Checklist Builder */}
        <div className="form-group" style={{ marginTop: '1.25rem' }}>
          <label className="form-label">Subject Topics / Syllabus</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Add a topic (e.g. Dynamic Routes & Loaders)"
              value={newTopicText}
              onChange={(e) => setNewTopicText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTopic();
                }
              }}
            />
            <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={handleAddTopic}>
              Add
            </Button>
          </div>

          <div
            style={{
              maxHeight: '160px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            {topics.map((t, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.45rem 0.75rem',
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.85rem',
                }}
              >
                <span>{t.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTopic(idx)}
                  className="btn btn-ghost"
                  style={{ padding: '2px', color: 'var(--accent-rose)' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer" style={{ padding: '1rem 0 0', marginTop: '1.5rem' }}>
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            {subject ? 'Update Subject' : 'Create Subject'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default SubjectModal;
