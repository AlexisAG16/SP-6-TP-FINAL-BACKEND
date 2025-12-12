// Validation middleware para obras
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isValidYear = (y) => {
    if (y === undefined || y === null || y === '') return false;
    const n = Number(y);
    return Number.isInteger(n) && n >= 1000 && n <= new Date().getFullYear();
};
const allowedTipos = ['PELICULA', 'LIBRO/SAGA', 'PELICULA/SAGA', 'SERIE', 'LIBRO/PELICULA/SAGA', 'PELICULA/LIBRO', 'OTROS'];

import sanitizeHtml from 'sanitize-html';
import { findAllObras } from '../repository/obra.repository.mjs';

const isValidImagePath = (v) => {
    if (!v) return false;
    const val = String(v).trim();
    const isUrl = /^https?:\/\//i.test(val);
    // Aceptar: URLs, rutas con "images", rutas con "public", rutas que empiezan con /, ./, ../
    const isLocalPath = val.includes('images') || val.includes('public') || val.startsWith('/') || val.startsWith('./') || val.startsWith('../');
    return isUrl || isLocalPath;
};

export const validateCreateObra = async (req, res, next) => {
    try {
        let { titulo, tipo_obra, anio_publicacion, genero, sinopsis, imagen } = req.body;

        // Sanitizar
        titulo = sanitizeHtml(String(titulo || '').trim(), { allowedTags: [], allowedAttributes: {} });
        tipo_obra = sanitizeHtml(String(tipo_obra || '').trim(), { allowedTags: [], allowedAttributes: {} });
        genero = sanitizeHtml(String(genero || '').trim(), { allowedTags: [], allowedAttributes: {} });
        sinopsis = sanitizeHtml(String(sinopsis || '').trim(), { allowedTags: [], allowedAttributes: {} });
        req.body.titulo = titulo;
        req.body.tipo_obra = tipo_obra;
        req.body.genero = genero;
        req.body.sinopsis = sinopsis;

        if (!isNonEmptyString(titulo)) return res.status(400).json({ message: 'El título es obligatorio.' });
        // Validar unicidad case-insensitive
        const obras = await findAllObras();
        if (obras.find(o => o.titulo.toLowerCase() === titulo.toLowerCase())) {
            return res.status(409).json({ message: 'Ya existe una obra con ese título.' });
        }
        if (!isNonEmptyString(tipo_obra)) return res.status(400).json({ message: 'El tipo de obra es obligatorio.' });
        if (!allowedTipos.includes(tipo_obra)) return res.status(400).json({ message: `El tipo de obra debe ser uno de: ${allowedTipos.join(', ')}.` });
        if (anio_publicacion && !isValidYear(anio_publicacion)) return res.status(400).json({ message: 'Año de publicación inválido.' });
        if (genero && genero.trim() && genero.length < 2) return res.status(400).json({ message: 'El género debe tener al menos 2 caracteres.' });
        if (sinopsis && String(sinopsis).length > 5000) return res.status(400).json({ message: 'La sinopsis es demasiado larga (máx. 5000 caracteres).' });

        if (imagen && !isValidImagePath(imagen)) return res.status(400).json({ message: 'Imagen inválida. Debe ser URL o ruta local.' });

        next();
    } catch (err) {
        console.error('validateCreateObra error:', err);
        return res.status(500).json({ message: 'Error en validación de obra.' });
    }
};

export const validateUpdateObra = (req, res, next) => {
    try {
        let { titulo, tipo_obra, anio_publicacion, genero, sinopsis, imagen } = req.body;

        // DEBUG: Log del payload entrante para ayudar a reproducir errores específicos
        // Puedes eliminar estos logs una vez que confirmemos la causa.
        console.debug('validateUpdateObra - payload raw:', {
            titulo, tipo_obra, anio_publicacion, genero, sinopsis, imagen
        });

        if (titulo !== undefined) {
            titulo = sanitizeHtml(String(titulo || '').trim(), { allowedTags: [], allowedAttributes: {} });
            req.body.titulo = titulo;
        }
        if (tipo_obra !== undefined) {
            tipo_obra = sanitizeHtml(String(tipo_obra || '').trim(), { allowedTags: [], allowedAttributes: {} });
            req.body.tipo_obra = tipo_obra;
        }
        if (genero !== undefined) {
            genero = sanitizeHtml(String(genero || '').trim(), { allowedTags: [], allowedAttributes: {} });
            req.body.genero = genero;
        }
        if (sinopsis !== undefined) {
            sinopsis = sanitizeHtml(String(sinopsis || '').trim(), { allowedTags: [], allowedAttributes: {} });
            req.body.sinopsis = sinopsis;
        }

        if (titulo !== undefined && !isNonEmptyString(titulo)) return res.status(400).json({ message: 'El título debe ser una cadena no vacía.' });
        if (tipo_obra !== undefined && !isNonEmptyString(tipo_obra)) return res.status(400).json({ message: 'Tipo de obra inválido.' });
        if (tipo_obra !== undefined && !allowedTipos.includes(tipo_obra)) return res.status(400).json({ message: `El tipo de obra debe ser uno de: ${allowedTipos.join(', ')}.` });
        if (anio_publicacion !== undefined && !isValidYear(anio_publicacion)) return res.status(400).json({ message: 'Año de publicación inválido.' });
        if (genero !== undefined && !isNonEmptyString(genero)) return res.status(400).json({ message: 'Genero inválido.' });
        if (sinopsis !== undefined && !isNonEmptyString(sinopsis)) return res.status(400).json({ message: 'Sinopsis inválida.' });
        if (sinopsis !== undefined && String(sinopsis).length > 5000) return res.status(400).json({ message: 'La sinopsis es demasiado larga (máx. 5000 caracteres).' });

        if (imagen !== undefined && imagen !== null && String(imagen).trim() !== '' && !isValidImagePath(imagen)) {
            console.debug('validateUpdateObra - imagen inválida:', imagen);
            return res.status(400).json({ message: 'Imagen inválida. Debe ser URL o ruta local.' });
        }

        next();
    } catch (err) {
        console.error('validateUpdateObra error:', err);
        return res.status(500).json({ message: 'Error en validación de actualización de obra.' });
    }
};

export default { validateCreateObra, validateUpdateObra };
