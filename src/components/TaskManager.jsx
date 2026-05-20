import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function TaskManager() {
  const [intentions, setIntentions] = useState(() => {
    try {
      const saved = localStorage.getItem('zen_intentions');
      return saved ? JSON.parse(saved) : [
        { id: 1, text: 'Plan tomorrow\'s key objectives', completed: false },
        { id: 2, text: 'Take a 10-minute deep breathing break', completed: true },
        { id: 3, text: 'Read 5 pages of a book', completed: false }
      ];
    } catch {
      return [];
    }
  });
  const [newText, setNewText] = useState('');

  useEffect(() => {
    localStorage.setItem('zen_intentions', JSON.stringify(intentions));
  }, [intentions]);

  const addIntention = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;
    setIntentions([
      ...intentions,
      { id: Date.now(), text: newText.trim(), completed: false }
    ]);
    setNewText('');
  };

  const toggleIntention = (id) => {
    setIntentions(
      intentions.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const removeIntention = (id) => {
    setIntentions(intentions.filter((item) => item.id !== id));
  };

  const completedCount = intentions.filter(i => i.completed).length;
  const progressPercent = intentions.length > 0 ? (completedCount / intentions.length) * 100 : 0;

  return (
    <div className="zen-card fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-accent-sage)', fontWeight: '500' }}>Focus</span>
        <h2 style={{ fontSize: '1.75rem', marginTop: '0.2rem' }}>Daily Intentions</h2>
      </div>

      <form onSubmit={addIntention} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="I intend to..."
          className="zen-input"
          style={{ flex: 1 }}
        />
        <button type="submit" className="zen-btn-icon" style={{ borderRadius: '8px' }} aria-label="Add Intention">
          <Plus size={18} />
        </button>
      </form>

      {/* Progress Bar */}
      {intentions.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.4rem' }}>
            <span>Alignment Progress</span>
            <span>{Math.round(progressPercent)}%</span>
          </div>
          <div style={{ height: '2px', background: 'var(--color-border)', borderRadius: '1px', overflow: 'hidden' }}>
            <div 
              style={{ 
                height: '100%', 
                background: 'var(--color-accent-sage)', 
                width: `${progressPercent}%`,
                transition: 'width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)'
              }} 
            />
          </div>
        </div>
      )}

      {/* Checklist items */}
      <div style={{ flex: 1, overflowY: 'auto', maxHeight: '250px', paddingRight: '4px' }}>
        {intentions.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem 0', fontStyle: 'italic', fontSize: '0.95rem' }}>
            No intentions defined yet. Set one above.
          </div>
        ) : (
          <ul style={{ listStyle: 'none' }}>
            {intentions.map((item) => (
              <li 
                key={item.id}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  padding: '0.6rem 0',
                  borderBottom: '1px solid rgba(230, 227, 223, 0.5)',
                  transition: 'opacity 0.2s ease'
                }}
              >
                <div 
                  onClick={() => toggleIntention(item.id)}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.75rem', 
                    cursor: 'pointer',
                    flex: 1,
                    userSelect: 'none'
                  }}
                >
                  <span style={{ color: item.completed ? 'var(--color-accent-sage)' : 'var(--color-text-muted)', display: 'inline-flex' }}>
                    {item.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </span>
                  <span 
                    style={{ 
                      textDecoration: item.completed ? 'line-through' : 'none',
                      color: item.completed ? 'var(--color-text-muted)' : 'var(--color-text)',
                      transition: 'all 0.3s ease',
                      fontSize: '0.95rem'
                    }}
                  >
                    {item.text}
                  </span>
                </div>
                <button 
                  onClick={() => removeIntention(item.id)}
                  className="zen-btn-icon" 
                  style={{ width: '28px', height: '28px', border: 'none' }}
                  aria-label="Delete intention"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
