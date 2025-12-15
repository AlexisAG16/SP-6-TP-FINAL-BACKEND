import jwt from 'jsonwebtoken';
import * as authRepository from '../repository/auth.repository.mjs';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};

export const register = async ({ nombre, email, password, adminCode }) => {
    email = email?.toLowerCase().trim();
    nombre = nombre?.trim();
    
    let newUser;
    try {
        const payload = { nombre, email, password };
        if (adminCode) {
            if (!process.env.ADMIN_SECRET) {
                throw new Error('Registro como admin no permitido en esta instancia (ADMIN_SECRET no definido).');
            }
            if (adminCode !== process.env.ADMIN_SECRET) {
                throw new Error('Código de administrador inválido.');
            }

            const adminCount = await authRepository.countAdmins();
            if (adminCount > 0) {
                throw new Error('Ya existe un administrador. Solo se permite un único usuario admin.');
            }
            payload.rol = 'admin';
        }

        newUser = await authRepository.createUser(payload);
    } catch (err) {
        if (err && err.code === 11000) {
            throw new Error('El usuario ya existe con ese email.');
        }
        throw err;
    }
    
    const token = generateToken(newUser._id);

    const userResponse = { 
        id: newUser._id, 
        nombre: newUser.nombre, 
        email: newUser.email, 
        rol: newUser.rol 
    };
    return { user: userResponse, token };
};

export const login = async ({ email, password }) => {
    const user = await authRepository.findUserByEmail(email);

    if (user && (await user.matchPassword(password))) {
        const token = generateToken(user._id);

        const userResponse = { 
            id: user._id, 
            nombre: user.nombre, 
            email: user.email, 
            rol: user.rol 
        };
        return { user: userResponse, token };
    } else {
        throw new Error('Credenciales inválidas (email o contraseña incorrectos).');
    }
};