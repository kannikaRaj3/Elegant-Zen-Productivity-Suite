import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, Calendar } from 'lucide-react';

export default function TimeBlocking() {
  const [blocks, setBlocks] = useState(() => {
    try {
      const saved = localStorage.getItem('zen_timeblocks');
      return saved ? JSON.parse(saved) : [
        { id: 1, startTime: '09:00', endTime: '10:30', title: 'Deep Work & Coding', type: 'focus' },
        { id: 2, startTime: '10:30', endTime: '11:00', title: 'Box Breathing & Tea', type: 'break' },
        { id: 3, startTime: '11:00', endTime: '12:30', title: 'Reading & Analysis', type: 'study' },
        { id: 4, startTime: '13:30', endTime: '15:00', title: 'Project Design', type: 'focus' }
      ];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [type, setType] = useState('focus'); // focus, break, study, routine
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    localStorage.setItem('zen_timeblocks', JSON.stringify(blocks));
  }, [blocks]);

  const addBlock = (e) => {
    e.preventDefault();
    if (!title.trim() || !startTime || !endTime) return;
    
    const newBlock = {
      id: Date.now(),
      title: title.trim(),
      startTime,
      endTime,
      type
    };

    // Sort blocks by start time
    const updated = [...blocks, newBlock].sort((a, b) => a.startTime.localeCompare(b.startTime));
    setBlocks(updated);
    setTitle('');
    setShowAddForm(false);
  };

  const removeBlock = (id) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const getThemeColor = (t) => {
    switch (t) {
      case 'focus': return { bg: 'rgba(200, 122, 83, 0.1)', border: 'var(--color-accent-terracotta)', text: 'var(--color-accent-terracotta)' };
      case 'break': return { bg: 'rgba(122, 139, 123, 0.1)', border: 'var(--color-accent-sage)', text: 'var(--color-accent-sage)' };
      case 'study': return { bg: 'rgba(197, 160, 89, 0.1)', border: 'var(--color-accent-ochre)', text: 'var(--color-accent-ochre)' };
      default: return { bg: 'rgba(28, 30, 33, 0.05)', border: 'var(--color-text-muted)', text: 'var(--color-text-muted)' };
    }
  };

  return (
    <div className="zen-card fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-accent-terracotta)', fontWeight: '500' }}>Schedule</span>
          <h2 style={{ fontSize: '1.75rem', marginTop: '0.2rem' }}>Time Blocks</h2>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="zen-btn"
          style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', border: '1px solid var(--color-border-dark)' }}
        >
          {showAddForm ? 'Close' : 'Add Block'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={addBlock} style={{ background: 'rgba(230, 227, 223, 0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.2rem' }}>Intent / Activity</label>
            <input 
              type="text" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              placeholder="e.g. Code Review" 
              className="zen-input" 
              style={{ fontSize: '0.9rem', padding: '0.25rem 0' }}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.2rem' }}>Start Time</label>
              <input 
                type="time" 
                value={startTime} 
                onChange={e => setStartTime(e.target.value)} 
                className="zen-input" 
                style={{ fontSize: '0.9rem', padding: '0.25rem 0' }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.2rem' }}>End Time</label>
              <input 
                type="time" 
                value={endTime} 
                onChange={e => setEndTime(e.target.value)} 
                className="zen-input" 
                style={{ fontSize: '0.9rem', padding: '0.25rem 0' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.3rem' }}>Block Type</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['focus', 'break', 'study', 'routine'].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  style={{
                    flex: 1,
                    padding: '0.3rem',
                    fontSize: '0.75rem',
                    borderRadius: '4px',
                    border: type === t ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                    background: type === t ? 'var(--color-text)' : 'transparent',
                    color: type === t ? 'var(--color-bg)' : 'var(--color-text-muted)',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit" 
            className="zen-btn-primary" 
            style={{ width: '100%', justifyContent: 'center', padding: '0.5rem', fontSize: '0.85rem', marginTop: '0.4rem' }}
          >
            Create Time Block
          </button>
        </form>
      )}

      {/* Timeline listing */}
      <div style={{ flex: 1, overflowY: 'auto', maxHeight: '280px', paddingRight: '4px' }}>
        {blocks.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '3rem 0', fontStyle: 'italic', fontSize: '0.95rem' }}>
            No scheduled blocks. Set a time block to organize your day.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', paddingLeft: '1rem' }}>
            {/* Vertical timeline line */}
            <div style={{ position: 'absolute', left: '4px', top: '8px', bottom: '8px', width: '1px', background: 'var(--color-border)' }} />

            {blocks.map((block) => {
              const theme = getThemeColor(block.type);
              return (
                <div 
                  key={block.id}
                  style={{ 
                    position: 'relative', 
                    display: 'flex', 
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    background: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    padding: '0.8rem 1rem',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {/* Timeline point */}
                  <div 
                    style={{ 
                      position: 'absolute', 
                      left: '-16px', 
                      top: '18px', 
                      width: '9px', 
                      height: '9px', 
                      borderRadius: '50%', 
                      background: theme.border,
                      border: '2px solid var(--color-bg)'
                    }} 
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', flex: 1, marginRight: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={12} style={{ color: 'var(--color-text-muted)' }} />
                      <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>
                        {block.startTime} – {block.endTime}
                      </span>
                      <span 
                        style={{ 
                          fontSize: '0.65rem', 
                          textTransform: 'uppercase', 
                          padding: '0.1rem 0.4rem', 
                          borderRadius: '10px', 
                          fontWeight: 'bold',
                          background: theme.bg,
                          color: theme.text,
                          border: `1px solid rgba(${block.type === 'focus' ? '200, 122, 83' : block.type === 'break' ? '122, 139, 123' : '197, 160, 89'}, 0.2)`
                        }}
                      >
                        {block.type}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.95rem', fontWeight: 400, color: 'var(--color-text)' }}>
                      {block.title}
                    </span>
                  </div>

                  <button 
                    onClick={() => removeBlock(block.id)}
                    className="zen-btn-icon" 
                    style={{ width: '28px', height: '28px', border: 'none', alignSelf: 'center' }}
                    aria-label="Delete block"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
