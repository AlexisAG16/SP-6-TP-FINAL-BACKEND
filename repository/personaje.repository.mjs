import Personaje from '../models/personaje.model.mjs'; 
import Obra from '../models/obra.model.mjs';

export const findPersonajes = async ({ nombre, tipo, page, limit }) => {
    const findCriteria = {};
    
    if (nombre) {
        findCriteria.nombre = { $regex: nombre, $options: 'i' }; 
    }
    if (tipo) {
        findCriteria.tipo = { $regex: tipo, $options: 'i' }; 
    }

    const skip = (page - 1) * limit;
    
const [personajes, totalItems] = await Promise.all([
    Personaje.find(findCriteria)
    
        .populate('obra', '_id titulo') 
        .limit(limit)
        .skip(skip)
        .sort({ nombre: 1 }), 
    Personaje.countDocuments(findCriteria)
]);

    for (const p of personajes) {
        if ((!p.obra || p.obra === null) && p.obraID) {
            try {
                const obraDoc = await Obra.findById(p.obraID).lean();
                if (obraDoc) p.obra = obraDoc;
            } catch (err) {
            }
        }
    }

    const totalPages = Math.ceil(totalItems / limit);
    
    return {
        personajes,
        meta: {
            totalItems,
            totalPages,
            currentPage: parseInt(page),
            itemsPerPage: parseInt(limit),
        }
    };
};

export const findById = async (id) => {
    const p = await Personaje.findById(id).populate('obra');
    if ((!p?.obra || p.obra === null) && p?.obraID) {
        try {
            const obraDoc = await Obra.findById(p.obraID).lean();
            if (obraDoc) p.obra = obraDoc;
        } catch (err) {
            // ignore
        }
    }
    return p;
};

export const create = async (data) => {
    const created = await Personaje.create(data);
    return await Personaje.findById(created._id).populate('obra', '_id titulo');
};
export const update = async (id, data) => {
    const updated = await Personaje.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    return await Personaje.findById(updated._id).populate('obra', '_id titulo');
};
export const remove = async (id) => Personaje.findByIdAndDelete(id);