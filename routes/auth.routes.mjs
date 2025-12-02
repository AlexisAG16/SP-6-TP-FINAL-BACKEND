// routes/auth.routes.mjs

import express from 'express';
import { registerUser, loginUser } from '../controllers/auth.controller.mjs';
import { validateRegister, validateLogin } from '../middleware/validation.user.mjs';

const router = express.Router();

// POST /api/auth/register
router.post('/register', validateRegister, registerUser);

// POST /api/auth/login
router.post('/login', validateLogin, loginUser);

export default router;