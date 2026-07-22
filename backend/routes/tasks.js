import express from 'express';
import requireAuth from '../middleware/auth.js';

const router = express.Router();

// In-memory placeholder data just to prove the protected pipeline works end-to-end.
// Swap this for a real Mongoose model whenever the actual feature is built.
const fakeTasks = [
  { id: 1, title: 'Wire up auth middleware', done: true },
  { id: 2, title: 'Style the dashboard', done: false },
];

// GET /api/tasks - only reachable with a valid JWT
router.get('/', requireAuth, (req, res) => {
  return res.status(200).json({
    message: `Protected data for ${req.user.email}`,
    tasks: fakeTasks,
  });
});

export default router;
