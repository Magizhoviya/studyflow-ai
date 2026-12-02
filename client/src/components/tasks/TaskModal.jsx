import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';

export const TaskModal = ({ isOpen, onClose, onSave, task = null, subjects = [] }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('React');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [estimatedTime, setEstimatedTime] = useState(45);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setSubject(task.subject || (subjects[0]?.name || 'React'));
      setPriority(task.priority || 'Medium');
      setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
      setEstimatedTime(task.estimatedTime || 45);
    } else {
      setTitle('');
      setDescription('');
      setSubject(subjects[0]?.name || 'React');
      setPriority('Medium');
      setDueDate(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setEstimatedTime(45);
    }
  }, [task, isOpen, subjects]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !subject) return;

    try {
      setIsSubmitting(true);
      await onSave({
        title: title.trim(),
        description: description.trim(),
        subject,
        priority,
        dueDate: dueDate ? new Date(dueDate) : new Date(),
        estimatedTime: Number(estimatedTime),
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
      title={task ? 'Edit Study Task' : 'Create New Study Task'}
      subtitle="Organize your daily study milestones and priorities."
    >
      <form onSubmit={handleSubmit}>
        <Input
          label="Task Title"
          placeholder="e.g. Master React Hooks and useEffect cleanups"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="form-group">
          <label className="form-label">Description (Optional)</label>
          <textarea
            className="form-textarea"
            placeholder="Key concepts to cover, notes, or exercise goals..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <select
              className="form-select"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            >
              {subjects.length > 0 ? (
                subjects.map((s) => (
                  <option key={s._id || s.name} value={s.name}>
                    {s.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="React">React</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="SQL">SQL</option>
                  <option value="DSA">DSA</option>
                </>
              )}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <Input
            label="Estimated Time (Minutes)"
            type="number"
            min="5"
            max="300"
            value={estimatedTime}
            onChange={(e) => setEstimatedTime(e.target.value)}
          />
        </div>

        <div className="modal-footer" style={{ padding: '1rem 0 0', marginTop: '1rem' }}>
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            {task ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;
