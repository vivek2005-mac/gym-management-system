const express = require('express');
const db = require('../config/db');
const { verifyToken, requireTrainer } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/members', verifyToken, requireTrainer, async (req, res) => {
  try {
    const [members] = await db.query(
      "SELECT id, name, email, goal FROM users WHERE role = 'member'"
    );
    res.json(members);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch members.' });
  }
});

router.post('/', verifyToken, requireTrainer, async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { title, member_id, notes, exercises } = req.body;
    const trainer_id = req.user.id;

    if (!title || !member_id || !Array.isArray(exercises) || exercises.length === 0) {
      return res.status(400).json({
        message: 'Title, member_id, and at least one exercise are required.'
      });
    }

    await conn.beginTransaction();

    const [planResult] = await conn.query(
      'INSERT INTO workout_plans (title, trainer_id, member_id, notes) VALUES (?, ?, ?, ?)',
      [title, trainer_id, member_id, notes || null]
    );

    const planId = planResult.insertId;

    for (const ex of exercises) {
      await conn.query(
        'INSERT INTO plan_exercises (plan_id, day_of_week, exercise_name, target_sets, target_reps) VALUES (?, ?, ?, ?, ?)',
        [planId, ex.day_of_week, ex.exercise_name, ex.target_sets, ex.target_reps]
      );
    }

    await conn.commit();

    res.status(201).json({
      message: 'Workout plan created successfully',
      planId
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Failed to create workout plan.' });
  } finally {
    conn.release();
  }
});

router.get('/member/:memberId', verifyToken, async (req, res) => {
  try {
    const { memberId } = req.params;

    const [plans] = await db.query(
      `SELECT wp.*, u.name AS trainer_name
       FROM workout_plans wp
       JOIN users u ON wp.trainer_id = u.id
       WHERE wp.member_id = ?
       ORDER BY wp.created_at DESC`,
      [memberId]
    );

    for (const plan of plans) {
      const [exercises] = await db.query(
        'SELECT * FROM plan_exercises WHERE plan_id = ? ORDER BY id ASC',
        [plan.id]
      );
      plan.exercises = exercises;
    }

    res.json(plans);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch member workout plans.' });
  }
});

router.delete('/:id', verifyToken, requireTrainer, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM workout_plans WHERE id = ?', [id]);
    res.json({ message: 'Workout plan deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete workout plan.' });
  }
});

module.exports = router;
