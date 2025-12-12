import { Router } from 'express';
import { getAllObras, getObraById, createObra, updateObra, deleteObra, cargarObrasMockApi } from '../controllers/obra.controller.mjs';
import { protect, admin } from '../middleware/auth.middleware.mjs';
import { validateCreateObra, validateUpdateObra } from '../middleware/validation.obra.mjs';

const router = Router();
// Ruta para cargar obras desde MockAPI (solo admins)
router.post('/cargar-mockapi', protect, admin, cargarObrasMockApi);

// Ruta pública para obtener todas las obras (el formulario la necesita)
// GET /api/obras
router.get('/', getAllObras);

// GET /api/obras/:id - Obtener una obra específica
router.get('/:id', getObraById);

// Rutas protegidas para administrar obras (solo admins)
router.post('/', protect, admin, validateCreateObra, createObra);
router.put('/:id', protect, admin, validateUpdateObra, updateObra);
router.delete('/:id', protect, admin, deleteObra);

export default router;