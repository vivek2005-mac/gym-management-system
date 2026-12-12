const express = require('express');
const db = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', verifyToken, async (req, res) => {
  try {
    const { exercise_name, sets_done, reps_done, weight_kg, log_date } = req.body;
    const member_id = req.user.id;

    if (!exercise_name || !sets_done || !reps_done || !log_date) {
      return res.status(400).json({
        message: 'exercise_name, sets_done, reps_done, and log_date are required.'
      });
    }

    const [result] = await db.query(
      'INSERT INTO workout_logs (member_id, exercise_name, sets_done, reps_done, weight_kg, log_date) VALUES (?, ?, ?, ?, ?, ?)',
      [member_id, exercise_name, sets_done, reps_done, weight_kg || null, log_date]
    );

    res.status(201).json({
      message: 'Workout logged successfully',
      logId: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to log workout.' });
  }
});

router.get('/member/:memberId', verifyToken, async (req, res) => {
  try {
    const { memberId } = req.params;
    const { exercise } = req.query;

    let query = 'SELECT * FROM workout_logs WHERE member_id = ?';
    const params = [memberId];

    if (exercise) {
      query += ' AND exercise_name LIKE ?';
      params.push(`%${exercise}%`);
    }

    query += ' ORDER BY log_date DESC, id DESC';

    const [logs] = await db.query(query, params);
    res.json(logs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch workout logs.' });
  }
});


router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM workout_logs WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Log not found" });
    }
    res.json({ message: "Log deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { exercise_name, sets_done, reps_done, weight_kg, log_date } = req.body;
    const [result] = await db.query(
      "UPDATE workout_logs SET exercise_name = ?, sets_done = ?, reps_done = ?, weight_kg = ?, log_date = ? WHERE id = ?",
      [exercise_name, sets_done, reps_done, weight_kg, log_date, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Log not found" });
    }
    res.json({ message: "Log updated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;


