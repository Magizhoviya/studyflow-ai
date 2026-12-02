import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';

export const SessionModal = ({ isOpen, onClose, onSave, session = null, subjects = [] }) => {
  const [subject, setSubject] = useState('React');
  const [topic, setTopic] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState(45);
  const [activity, setActivity] = useState('Concept revision');
  const [priority, setPriority] = useState('Medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    if (session) {
      setSubject(session.subject || (subjects[0]?.name || 'React'));
      setTopic(session.topic || '');
      setDayOfWeek(session.dayOfWeek || 'Monday');
      setStartTime(session.startTime || '09:00');
      setDuration(session.duration || 45);
      setActivity(session.activity || 'Concept revision');
      setPriority(session.priority || 'Medium');
    } else {
      setSubject(subjects[0]?.name || 'React');
      setTopic('');
      setDayOfWeek('Monday');
      setStartTime('09:00');
      setDuration(45);
      setActivity('Concept revision + exercises');
      setPriority('Medium');
    }
  }, [session, isOpen, subjects]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject || !topic.trim() || !startTime) return;

    // Calculate end time
    const [h, m] = startTime.split(':').map(Number);
    const endMinutes = h * 60 + m + Number(duration);
    const endH = String(Math.floor(endMinutes / 60) % 24).padStart(2, '0');
    const endM = String(endMinutes % 60).padStart(2, '0');
    const endTime = `${endH}:${endM}`;

    try {
      setIsSubmitting(true);
      await onSave({
        subject,
        topic: topic.trim(),
        dayOfWeek,
        startTime,
        endTime,
        duration: Number(duration),
        activity,
        priority,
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
      title={session ? 'Edit Study Session' : 'Schedule Study Session'}
      subtitle="Time-block your study sessions on your weekly calendar."
    >
      <form onSubmit={handleSubmit}>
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
            <label className="form-label">Day of Week</label>
            <select
              className="form-select"
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value)}
            >
              {daysOfWeek.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Input
          label="Topic / Focus Area"
          placeholder="e.g. SQL Window Functions Practice"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <Input
            label="Start Time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />

          <Input
            label="Duration (Minutes)"
            type="number"
            min="15"
            max="240"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1rem' }}>
          <Input
            label="Activity Mode"
            placeholder="e.g. Concept revision, LeetCode drill"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
          />

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="modal-footer" style={{ padding: '1rem 0 0', marginTop: '1rem' }}>
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            {session ? 'Update Session' : 'Schedule Session'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default SessionModal;
