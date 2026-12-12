import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function MemberDashboard() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [logs, setLogs] = useState([]);
  const [filterExercise, setFilterExercise] = useState("");
  const [logForm, setLogForm] = useState({
    exercise_name: "",
    sets_done: 3,
    reps_done: 10,
    weight_kg: "",
    log_date: new Date().toISOString().split("T")[0],
  });

  const loadData = async (search = "") => {
    if (!user) return;
    const [plansRes, logsRes] = await Promise.all([
      API.get(`/plans/member/${user.id}`),
      API.get(`/logs/member/${user.id}${search ? `?exercise=${encodeURIComponent(search)}` : ""}`),
    ]);
    setPlans(plansRes.data);
    setLogs(logsRes.data);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    await API.post("/logs", {
      ...logForm,
      sets_done: Number(logForm.sets_done),
      reps_done: Number(logForm.reps_done),
      weight_kg: logForm.weight_kg ? Number(logForm.weight_kg) : null,
    });
    setLogForm({ ...logForm, exercise_name: "", weight_kg: "" });
    loadData(filterExercise);
  };

  const handleDeleteLog = async (logId) => {
    try {
      await API.delete(`/logs/${logId}`);
      loadData(filterExercise);
    } catch (err) {
      alert(err.response?.data?.message || "Log delete nahi ho paya.");
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    setFilterExercise(val);
    loadData(val);
  };

  const totalVolume = logs.reduce(
    (sum, item) => sum + Number(item.sets_done) * Number(item.reps_done) * (Number(item.weight_kg) || 0),
    0
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Member Dashboard</h1>
          <p className="page-subtitle">Follow your coach’s routine and log your daily lifts</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Active Fitness Goal</div>
          <div className="stat-value" style={{ fontSize: "1.15rem", color: "var(--gold)" }}>
            {user?.goal || "General Fitness"}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Assigned Plans</div>
          <div className="stat-value">{plans.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Logged Sets Entries</div>
          <div className="stat-value">{logs.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Lifted Volume</div>
          <div className="stat-value">{totalVolume.toLocaleString()} kg</div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">My Assigned Workout Plans</h2>
        {plans.length === 0 ? (
          <p className="page-subtitle">Abhi koi workout plan assign nahi hua hai.</p>
        ) : (
          plans.map((plan) => (
            <div key={plan.id} className="plan-card">
              <div className="plan-header">
                <div>
                  <strong style={{ fontSize: "1.08rem" }}>{plan.title}</strong>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.88rem", marginLeft: 10 }}>
                    Coach: {plan.trainer_name}
                  </span>
                  {plan.notes && <p className="plan-notes">{plan.notes}</p>}
                </div>
              </div>
              <ul className="exercise-list">
                {plan.exercises?.map((ex) => (
                  <li key={ex.id} className="exercise-item">
                    <div>
                      <span className="day-pill">{ex.day_of_week}</span>
                      <strong>{ex.exercise_name}</strong>
                      <span style={{ color: "var(--text-secondary)", marginLeft: 10 }}>
                        ({ex.target_sets} sets × {ex.target_reps} reps)
                      </span>
                    </div>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => setLogForm({ ...logForm, exercise_name: ex.exercise_name })}
                    >
                      + Log This
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <h2 className="card-title">Log Completed Workout</h2>
        <form onSubmit={handleLogSubmit} style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <input
            style={{ flex: "1 1 200px" }}
            placeholder="Exercise Name"
            value={logForm.exercise_name}
            onChange={(e) => setLogForm({ ...logForm, exercise_name: e.target.value })}
            required
          />
          <input
            type="number"
            min="1"
            placeholder="Sets"
            value={logForm.sets_done}
            onChange={(e) => setLogForm({ ...logForm, sets_done: e.target.value })}
            style={{ width: 85 }}
            required
          />
          <input
            type="number"
            min="1"
            placeholder="Reps"
            value={logForm.reps_done}
            onChange={(e) => setLogForm({ ...logForm, reps_done: e.target.value })}
            style={{ width: 85 }}
            required
          />
          <input
            type="number"
            step="0.5"
            placeholder="Weight (kg)"
            value={logForm.weight_kg}
            onChange={(e) => setLogForm({ ...logForm, weight_kg: e.target.value })}
            style={{ width: 125 }}
          />
          <input
            type="date"
            value={logForm.log_date}
            onChange={(e) => setLogForm({ ...logForm, log_date: e.target.value })}
            required
          />
          <button type="submit" className="btn-primary">Save Log</button>
        </form>
      </div>

      <div className="card">
        <div className="page-header" style={{ marginBottom: 14 }}>
          <h2 className="card-title" style={{ marginBottom: 0 }}>Workout History</h2>
          <input
            placeholder="Filter by exercise..."
            value={filterExercise}
            onChange={handleSearch}
            style={{ width: 220 }}
          />
        </div>

        {logs.length === 0 ? (
          <p className="page-subtitle">Abhi tak koi workout log nahi hai.</p>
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
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((item) => (
                  <tr key={item.id}>
                    <td>{item.log_date?.slice(0, 10)}</td>
                    <td><strong>{item.exercise_name}</strong></td>
                    <td>{item.sets_done}</td>
                    <td>{item.reps_done}</td>
                    <td>{item.weight_kg ? `${item.weight_kg} kg` : "-"}</td>
                    <td>
                      <button className="btn-danger" onClick={() => handleDeleteLog(item.id)}>
                        Delete
                      </button>
                    </td>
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
