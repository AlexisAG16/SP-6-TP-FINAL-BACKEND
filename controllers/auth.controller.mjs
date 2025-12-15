import * as authService from '../services/auth.service.mjs';

export const registerUser = async (req, res) => {
    try {
        const { nombre, email, password, adminCode } = req.body;
        
        if (!nombre || !email || !password) {
            return res.status(400).json({ message: 'Por favor, introduce nombre, email y contraseña.' });
        }

        const data = await authService.register({ nombre, email, password, adminCode });
        res.status(201).json(data);
    } catch (error) {
        console.error('Error en registerUser:', error);

        if (error.code === 11000 || /ya existe/i.test(error.message)) {
            return res.status(409).json({ message: error.message });
        }

        if (/admin|Código de administrador inválido|ADMIN_SECRET/i.test(error.message)) {
            return res.status(403).json({ message: error.message });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Error interno al registrar usuario.' });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
             return res.status(400).json({ message: 'Por favor, introduce email y contraseña.' });
        }
        
        const data = await authService.login({ email, password });
        res.status(200).json(data);
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
};