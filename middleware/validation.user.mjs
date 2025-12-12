import validator from 'validator';
import * as authRepo from '../repository/auth.repository.mjs';

import sanitizeHtml from 'sanitize-html';
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

export const validateRegister = async (req, res, next) => {
    try {
        const { nombre, email, password, adminCode } = req.body;

        if (!isNonEmptyString(nombre)) return res.status(400).json({ message: 'El nombre es obligatorio.' });
        
        const sanitizedNombre = sanitizeHtml(String(nombre).trim(), { allowedTags: [], allowedAttributes: {} });
        
        // Validar que después de sanitizar siga siendo no-vacío
        if (!isNonEmptyString(sanitizedNombre)) {
            return res.status(400).json({ message: 'El nombre contiene solo caracteres inválidos.' });
        }
        
        req.body.nombre = sanitizedNombre;

        if (!isNonEmptyString(email) || !validator.isEmail(String(email))) {
            return res.status(400).json({ message: 'Email inválido.' });
        }

        if (!isNonEmptyString(password) || String(password).length < 6) {
            return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres.' });
        }

        // Si quieren crear admin, se evaluará el adminCode en service; aquí sólo comprobamos el tipo
        if (adminCode !== undefined && adminCode !== null && String(adminCode).length === 0) {
            return res.status(400).json({ message: 'Código admin inválido.' });
        }

        // Comprobar si el email ya está en uso — esto evita intentar crear y fallar por unique index
        const exists = await authRepo.findUserByEmail(String(email).toLowerCase().trim());
        if (exists) return res.status(409).json({ message: 'El email ya está registrado.' });
        // Validar unicidad case-insensitive
        if (authRepo.getAllUsers) {
            const allUsers = await authRepo.getAllUsers();
            if (allUsers.find(u => u.email.toLowerCase() === String(email).toLowerCase().trim())) {
                return res.status(409).json({ message: 'El email ya está registrado.' });
            }
        }

        next();
    } catch (err) {
        console.error('validateRegister error', err);
        return res.status(500).json({ message: 'Error en validación de registro.' });
    }
};

export const validateLogin = (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!isNonEmptyString(email) || !validator.isEmail(String(email))) return res.status(400).json({ message: 'Email inválido.' });
        if (!isNonEmptyString(password)) return res.status(400).json({ message: 'La contraseña es obligatoria.' });
        next();
    } catch (err) {
        console.error('validateLogin error', err);
        return res.status(500).json({ message: 'Error en validación de login.' });
    }
};

export default { validateRegister, validateLogin };
