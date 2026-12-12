import { useEffect, useState } from 'react';
import API from '../services/api';

export default function TrainerDashboard() {
  const [members, setMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState([
    { day_of_week: 'Monday', exercise_name: '', target_sets: 3, target_reps: '10-12' },
  ]);
  const [memberPlans, setMemberPlans] = useState([]);
  const [memberLogs, setMemberLogs] = useState([]);

  const fetchMembers = async () => {
    const res = await API.get('/plans/members');
    setMembers(res.data);
    if (res.data.length > 0 && !selectedMemberId) {
      setSelectedMemberId(res.data[0].id);
    }
  };

  const fetchMemberData = async (memberId) => {
    if (!memberId) return;
    const [plansRes, logsRes] = await Promise.all([
      API.get(`/plans/member/${memberId}`),
      API.get(`/logs/member/${memberId}`),
    ]);
    setMemberPlans(plansRes.data);
    setMemberLogs(logsRes.data);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    if (selectedMemberId) {
      fetchMemberData(selectedMemberId);
    }
  }, [selectedMemberId]);

  const addExerciseRow = () => {
    setExercises([
      ...exercises,
      { day_of_week: 'Monday', exercise_name: '', target_sets: 3, target_reps: '10-12' },
    ]);
  };

  const removeExerciseRow = (index) => {
    if (exercises.length === 1) return;
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleExerciseChange = (index, field, value) => {
    const updated = [...exercises];
    updated[index][field] = value;
    setExercises(updated);
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    await API.post('/plans', {
      title,
      member_id: Number(selectedMemberId),
      notes,
      exercises,
    });
    setTitle('');
    setNotes('');
    setExercises([{ day_of_week: 'Monday', exercise_name: '', target_sets: 3, target_reps: '10-12' }]);
    fetchMemberData(selectedMemberId);
  };

  const handleDeletePlan = async (planId) => {
    await API.delete(`/plans/${planId}`);
    fetchMemberData(selectedMemberId);
  };

  const selectedMember = members.find((m) => String(m.id) === String(selectedMemberId));

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Trainer Dashboard</h1>
          <p className="page-subtitle">Manage clients, build weekly splits, and track client workout logs</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Client:</span>
          <select value={selectedMemberId} onChange={(e) => setSelectedMemberId(e.target.value)}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.goal || 'General Fitness'})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Active Clients</div>
          <div className="stat-value">{members.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Selected Client Goal</div>
          <div className="stat-value" style={{ fontSize: '1.15rem', color: 'var(--accent)' }}>
            {selectedMember?.goal || 'Not specified'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Assigned Plans</div>
          <div className="stat-value">{memberPlans.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Client Logged Sets</div>
          <div className="stat-value">{memberLogs.length}</div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Assign New Workout Plan</h2>
        <form onSubmit={handleCreatePlan}>
          <div className="form-grid-2">
            <input
              placeholder="Plan Title (e.g., Push Pull Hypertrophy)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              placeholder="Trainer Notes (e.g., 90s rest between compound sets)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 10 }}>
            Routine Exercises
          </p>

          {exercises.map((ex, idx) => (
            <div key={idx} className="exercise-row">
              <select
                value={ex.day_of_week}
                onChange={(e) => handleExerciseChange(idx, 'day_of_week', e.target.value)}
              >
                <option>Monday</option>
                <option>Tuesday</option>
                <option>Wednesday</option>
                <option>Thursday</option>
                <option>Friday</option>
                <option>Saturday</option>
              </select>
              <input
                placeholder="Exercise Name (e.g., Barbell Squat)"
                value={ex.exercise_name}
                onChange={(e) => handleExerciseChange(idx, 'exercise_name', e.target.value)}
                required
              />
              <input
                type="number"
                min="1"
                placeholder="Sets"
                value={ex.target_sets}
                onChange={(e) => handleExerciseChange(idx, 'target_sets', Number(e.target.value))}
                required
              />
              <input
                placeholder="Reps (8-12)"
                value={ex.target_reps}
                onChange={(e) => handleExerciseChange(idx, 'target_reps', e.target.value)}
                required
              />
              <button
                type="button"
                className="btn-danger"
                onClick={() => removeExerciseRow(idx)}
                title="Remove row"
              >
                ✕
              </button>
            </div>
          ))}

          <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
            <button type="button" className="btn-secondary" onClick={addExerciseRow}>
              + Add Exercise
            </button>
            <button type="submit" className="btn-primary">
              Save & Assign Plan
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="card-title">Assigned Plans for {selectedMember?.name || 'Client'}</h2>
        {memberPlans.length === 0 ? (
          <p className="page-subtitle">Is client ke liye abhi koi plan assign nahi hai.</p>
        ) : (
          memberPlans.map((plan) => (
            <div key={plan.id} className="plan-card">
              <div className="plan-header">
                <div>
                  <strong style={{ fontSize: '1.08rem' }}>{plan.title}</strong>
                  {plan.notes && <p className="plan-notes">{plan.notes}</p>}
                </div>
                <button className="btn-danger" onClick={() => handleDeletePlan(plan.id)}>
                  Delete Plan
                </button>
              </div>
              <ul className="exercise-list">
                {plan.exercises?.map((ex) => (
                  <li key={ex.id} className="exercise-item">
                    <div>
                      <span className="day-pill">{ex.day_of_week}</span>
                      <strong>{ex.exercise_name}</strong>
                    </div>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {ex.target_sets} sets × {ex.target_reps} reps
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <h2 className="card-title">{selectedMember?.name || 'Client'}'s Recent Workout Logs</h2>
        {memberLogs.length === 0 ? (
          <p className="page-subtitle">Is client ne abhi tak koi workout log nahi kiya hai.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Exercise</th>
                  <th>Sets</th>
                  <th>Reps</th>
                  <th>Weight (kg)</th>
                </tr>
              </thead>
              <tbody>
                {memberLogs.map((item) => (
                  <tr key={item.id}>
                    <td>{item.log_date?.slice(0, 10)}</td>
                    <td><strong>{item.exercise_name}</strong></td>
                    <td>{item.sets_done}</td>
                    <td>{item.reps_done}</td>
                    <td>{item.weight_kg ? `${item.weight_kg} kg` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
