import React, { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import Badge from '../ui/Badge.jsx';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import { Sparkles, CheckCircle2, Clock, ArrowRight, Plus } from 'lucide-react';
import { aiService } from '../../services/aiService.js';
import { taskService } from '../../services/taskService.js';
import { useToast } from '../../context/ToastContext.jsx';
import confetti from 'canvas-confetti';

export const GoalBreakdownModal = ({ isOpen, onClose, onTasksAdded }) => {
  const [goal, setGoal] = useState('Learn React');
  const [level, setLevel] = useState('Intermediate');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [addingTasks, setAddingTasks] = useState(false);
  const { success, error } = useToast();

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!goal.trim()) return;

    try {
      setLoading(true);
      const res = await aiService.generateGoalBreakdown(goal.trim(), level);
      if (res && res.data) {
        setResult(res.data);
      }
    } catch (err) {
      error(err.message || 'Failed to break down goal');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAllToTasks = async () => {
    if (!result || !result.milestones || result.milestones.length === 0) return;

    try {
      setAddingTasks(true);
      const tasksToCreate = result.milestones.map((m, index) => ({
        title: m.topic,
        description: `${m.description} | Recommended: ${m.activity}`,
        subject: m.subject || 'General',
        priority: index === 0 ? 'High' : 'Medium',
        estimatedTime: m.estimatedTime || 45,
        dueDate: new Date(Date.now() + (index + 1) * 24 * 60 * 60 * 1000),
        source: 'AI Goal Breakdown',
      }));

      await taskService.createBulkTasks(tasksToCreate);
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
      success(`Added ${tasksToCreate.length} roadmap milestones to your Tasks!`);

      if (onTasksAdded) onTasksAdded();
      onClose();
    } catch (err) {
      error(err.message || 'Failed to add tasks');
    } finally {
      setAddingTasks(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Goal Breakdown & Roadmap"
      subtitle="Transform any ambitious learning goal into sequential actionable tasks."
      maxWidth="680px"
    >
      <div>
        <form onSubmit={handleGenerate} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ flex: 1 }}>
            <Input
              placeholder="e.g. Learn React, Master SQL Queries, DSA Tree Traversal..."
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              required
            />
          </div>
          <select
            className="form-select"
            style={{ width: '140px' }}
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <Button variant="primary" type="submit" icon={Sparkles} isLoading={loading}>
            Break Down
          </Button>
        </form>

        {loading && (
          <LoadingSpinner
            isAI
            message="StudyFlow AI is generating your progressive milestone roadmap..."
          />
        )}

        {result && !loading && (
          <div className="animate-fade-in">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.875rem 1rem',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1rem',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{result.goalTitle}</h4>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Total Estimated Study: ~{result.totalEstimatedHours || 8} hours ({result.milestones?.length || 0} milestones)
                </span>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={handleAddAllToTasks}
                isLoading={addingTasks}
              >
                Add All to Tasks
              </Button>
            </div>

            {/* Milestones Flow */}
            <div
              style={{
                maxHeight: '340px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                paddingRight: '4px',
              }}
            >
              {result.milestones?.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '0.875rem 1rem',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--primary-light)',
                          color: 'var(--primary)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {item.step || idx + 1}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '0.925rem', color: 'var(--text-primary)' }}>
                        {item.topic}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Badge variant={item.difficulty === 'Advanced' ? 'high' : item.difficulty === 'Intermediate' ? 'medium' : 'low'}>
                        {item.difficulty}
                      </Badge>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Clock size={12} /> {item.estimatedTime}m
                      </span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{item.description}</p>

                  {item.activity && (
                    <div style={{ fontSize: '0.775rem', color: 'var(--primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ArrowRight size={12} /> {item.activity}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default GoalBreakdownModal;
