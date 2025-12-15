import { Router } from 'express';
import { getAllObras, getObraById, createObra, updateObra, deleteObra, cargarObrasMockApi } from '../controllers/obra.controller.mjs';
import { protect, admin } from '../middleware/auth.middleware.mjs';
import { validateCreateObra, validateUpdateObra } from '../middleware/validation.obra.mjs';

const router = Router();

router.post('/cargar-mockapi', protect, admin, cargarObrasMockApi);

router.get('/', getAllObras);

router.get('/:id', getObraById);

router.post('/', protect, admin, validateCreateObra, createObra);
router.put('/:id', protect, admin, validateUpdateObra, updateObra);
router.delete('/:id', protect, admin, deleteObra);

export default router;