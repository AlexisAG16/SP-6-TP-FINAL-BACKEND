import mongoose from 'mongoose';
import sanitizeHtml from 'sanitize-html';

// Helpers
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isValidYear = (y) => {
    if (y === undefined || y === null || y === '') return false;
    const n = Number(y);
    return Number.isInteger(n) && n >= 1000 && n <= new Date().getFullYear();
};

const isValidImagePath = (v) => {
    if (!v) return false;
    const val = String(v).trim();
    const isUrl = /^https?:\/\//i.test(val);
    // Aceptar: URLs, rutas con "images", rutas con "public", rutas que empiezan con /, ./, ../
    const isLocalPath = val.includes('images') || val.includes('public') || val.startsWith('/') || val.startsWith('./') || val.startsWith('../');
    return isUrl || isLocalPath;
};

export const validateCreatePersonaje = (req, res, next) => {
    try {
        let { nombre, tipo, obra, clasificacion, imagen, poderes, descripcion } = req.body;

        // Sanitizar campos de texto para evitar XSS
        nombre = sanitizeHtml(String(nombre || '').trim(), { allowedTags: [], allowedAttributes: {} });
        tipo = sanitizeHtml(String(tipo || '').trim(), { allowedTags: [], allowedAttributes: {} });
        descripcion = sanitizeHtml(String(descripcion || '').trim(), { allowedTags: [], allowedAttributes: {} });
        // poderes puede ser array o string; si es string, limpiarlo
        if (typeof poderes === 'string') {
            poderes = sanitizeHtml(poderes, { allowedTags: [], allowedAttributes: {} });
        }
        req.body.nombre = nombre;
        req.body.tipo = tipo;
        req.body.descripcion = descripcion;
        req.body.poderes = poderes;

        // Required
        if (!isNonEmptyString(nombre)) return res.status(400).json({ message: 'El nombre del personaje es obligatorio.' });
        if (!isNonEmptyString(tipo)) return res.status(400).json({ message: 'El tipo de personaje es obligatorio.' });

        // obra: optional, if provided must be a valid ObjectId
        if (obra) {
            if (!mongoose.Types.ObjectId.isValid(String(obra))) {
                return res.status(400).json({ message: 'El campo obra debe ser un ID válido.' });
            }
        }

        // clasificacion: check value if provided
        if (clasificacion && !['Protagonista', 'Antagonista', 'Aliado', 'Secundario'].includes(String(clasificacion))) {
            return res.status(400).json({ message: 'Clasificación inválida para personaje.' });
        }

        // imagen optional, validate format if provided
        if (imagen && !isValidImagePath(imagen)) {
            return res.status(400).json({ message: 'Imagen inválida. Debe ser una URL o una ruta local.' });
        }

        // poderes may be array or comma string — allow both; no further validation here

        // descripcion optional — limit length
        if (descripcion && String(descripcion).length > 5000) {
            return res.status(400).json({ message: 'Descripción demasiado larga (máx. 5000 caracteres).' });
        }

        next();
    } catch (err) {
        console.error('validateCreatePersonaje error:', err);
        return res.status(500).json({ message: 'Error en validación de personaje.' });
    }
};

export const validateUpdatePersonaje = (req, res, next) => {
    try {
        let { nombre, tipo, obra, clasificacion, imagen, poderes, descripcion } = req.body;

        // Sanitizar si existen para evitar XSS
        if (nombre !== undefined) {
            nombre = sanitizeHtml(String(nombre || '').trim(), { allowedTags: [], allowedAttributes: {} });
            req.body.nombre = nombre;
        }
        if (tipo !== undefined) {
            tipo = sanitizeHtml(String(tipo || '').trim(), { allowedTags: [], allowedAttributes: {} });
            req.body.tipo = tipo;
        }
        if (descripcion !== undefined) {
            descripcion = sanitizeHtml(String(descripcion || '').trim(), { allowedTags: [], allowedAttributes: {} });
            req.body.descripcion = descripcion;
        }
        if (typeof poderes === 'string') {
            req.body.poderes = sanitizeHtml(poderes, { allowedTags: [], allowedAttributes: {} });
        }

        // If present, must be valid types
        if (nombre !== undefined && !isNonEmptyString(nombre)) return res.status(400).json({ message: 'El nombre debe ser una cadena no vacía.' });
        if (tipo !== undefined && !isNonEmptyString(tipo)) return res.status(400).json({ message: 'El tipo debe ser una cadena no vacía.' });

        if (obra !== undefined && obra !== null && String(obra).trim() !== '') {
            if (!mongoose.Types.ObjectId.isValid(String(obra))) {
                return res.status(400).json({ message: 'El campo obra debe ser un ID válido.' });
            }
        }

        if (clasificacion !== undefined && clasificacion !== null && !['Protagonista', 'Antagonista', 'Aliado', 'Secundario'].includes(String(clasificacion))) {
            return res.status(400).json({ message: 'Clasificación inválida para personaje.' });
        }

        if (imagen !== undefined && imagen !== null && String(imagen).trim() !== '' && !isValidImagePath(imagen)) {
            return res.status(400).json({ message: 'Imagen inválida. Debe ser una URL o una ruta local.' });
        }

        if (descripcion !== undefined && descripcion !== null && String(descripcion).length > 5000) {
            return res.status(400).json({ message: 'Descripción demasiado larga (máx. 5000 caracteres).' });
        }

        next();
    } catch (err) {
        console.error('validateUpdatePersonaje error:', err);
        return res.status(500).json({ message: 'Error en validación de actualización de personaje.' });
    }
};

export default { validateCreatePersonaje, validateUpdatePersonaje };
