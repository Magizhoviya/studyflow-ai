import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Clock,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
  Layers,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { subjectService } from '../services/subjectService.js';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/ui/Button.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import SubjectModal from '../components/subjects/SubjectModal.jsx';
import confetti from 'canvas-confetti';

export const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSubjectId, setExpandedSubjectId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const { success, error } = useToast();

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const res = await subjectService.getSubjects();
      if (res && res.subjects) {
        setSubjects(res.subjects);
        if (res.subjects.length > 0 && !expandedSubjectId) {
          setExpandedSubjectId(res.subjects[0]._id);
        }
      }
    } catch (err) {
      error(err.message || 'Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleToggleTopic = async (subjectId, topicId) => {
    try {
      const res = await subjectService.toggleTopic(subjectId, topicId);
      if (res && res.subject) {
        confetti({ particleCount: 30, spread: 45, origin: { y: 0.8 } });
        success('Topic updated!');
        fetchSubjects();
      }
    } catch (err) {
      error(err.message || 'Failed to update topic');
    }
  };

  const handleSaveSubject = async (subjectData) => {
    try {
      if (editingSubject) {
        await subjectService.updateSubject(editingSubject._id, subjectData);
        success('Subject updated successfully');
      } else {
        await subjectService.createSubject(subjectData);
        success('New subject added to your curriculum!');
      }
      setEditingSubject(null);
      fetchSubjects();
    } catch (err) {
      error(err.message || 'Failed to save subject');
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;

    try {
      await subjectService.deleteSubject(id);
      success('Subject deleted');
      fetchSubjects();
    } catch (err) {
      error(err.message || 'Failed to delete subject');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-header-title">Subjects & Topic Mastery</h2>
          <p className="page-header-subtitle">
            Track syllabus progress, dedicated study hours, and completed topics.
          </p>
        </div>

        <div className="page-header-actions">
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setEditingSubject(null);
              setIsModalOpen(true);
            }}
          >
            Add Subject
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading curriculum and topic progress..." />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects registered"
          description="Add your first study subject to start tracking syllabus completion."
          actionLabel="Add Subject"
          onAction={() => {
            setEditingSubject(null);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {subjects.map((subject) => {
            const isExpanded = expandedSubjectId === subject._id;
            const completedTopics = (subject.topics || []).filter((t) => t.completed).length;
            const totalTopics = (subject.topics || []).length;
            const displayProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : subject.progress || 0;

            return (
              <div
                key={subject._id}
                className="glass-panel"
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  borderTop: `4px solid ${subject.color || 'var(--primary)'}`,
                }}
              >
                {/* Subject Card Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: `${subject.color}20`,
                        color: subject.color || 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <BookOpen size={22} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{subject.name}</h3>
                      <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                        Last studied: {new Date(subject.lastStudied || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <button
                      onClick={() => {
                        setEditingSubject(subject);
                        setIsModalOpen(true);
                      }}
                      className="btn btn-ghost"
                      style={{ padding: '6px' }}
                      title="Edit Subject"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => handleDeleteSubject(subject._id)}
                      className="btn btn-ghost"
                      style={{ padding: '6px', color: 'var(--accent-rose)' }}
                      title="Delete Subject"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Percentage */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Mastery</span>
                    <span style={{ fontWeight: 700, color: subject.color || 'var(--primary)' }}>
                      {displayProgress}%
                    </span>
                  </div>
                  <ProgressBar
                    value={displayProgress}
                    color={subject.color || 'var(--primary)'}
                    height="8px"
                  />
                </div>

                {/* Stats Row */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    backgroundColor: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>STUDY TIME</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {Number((subject.studyHours || 0).toFixed(1))} hrs
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>TOPICS COMPLETED</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {completedTopics} / {totalTopics}
                    </div>
                  </div>
                </div>

                {/* Topics Accordion */}
                <div>
                  <button
                    type="button"
                    onClick={() => setExpandedSubjectId(isExpanded ? null : subject._id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '0.5rem 0',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span>Syllabus Topics ({totalTopics})</span>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isExpanded && (
                    <div
                      className="animate-fade-in"
                      style={{
                        marginTop: '0.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.4rem',
                        maxHeight: '200px',
                        overflowY: 'auto',
                      }}
                    >
                      {subject.topics && subject.topics.length > 0 ? (
                        subject.topics.map((topic) => (
                          <div
                            key={topic._id}
                            onClick={() => handleToggleTopic(subject._id, topic._id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '0.45rem 0.65rem',
                              backgroundColor: topic.completed ? 'var(--bg-surface)' : 'var(--bg-surface-elevated)',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--border-subtle)',
                              cursor: 'pointer',
                              fontSize: '0.825rem',
                              opacity: topic.completed ? 0.7 : 1,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              {topic.completed ? (
                                <CheckCircle2 size={16} color="var(--accent-emerald)" />
                              ) : (
                                <Circle size={16} color="var(--text-muted)" />
                              )}
                              <span
                                style={{
                                  textDecoration: topic.completed ? 'line-through' : 'none',
                                  color: topic.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                                }}
                              >
                                {topic.name}
                              </span>
                            </div>
                            <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                              {topic.estimatedMinutes || 45}m
                            </span>
                          </div>
                        ))
                      ) : (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.5rem' }}>
                          No syllabus topics added yet. Click edit to add topics.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Subject Add/Edit Modal */}
      <SubjectModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
        subject={editingSubject}
      />
    </div>
  );
};

export default Subjects;
