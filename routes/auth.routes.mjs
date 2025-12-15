import express from 'express';
import { registerUser, loginUser } from '../controllers/auth.controller.mjs';
import { validateRegister, validateLogin } from '../middleware/validation.user.mjs';

const router = express.Router();

router.post('/register', validateRegister, registerUser);

router.post('/login', validateLogin, loginUser);

export default router;