import Obra from '../models/obra.model.mjs'; 

export const findAllObras = async () => {
    return Obra.find({}, '_id titulo tipo_obra anio_publicacion genero imagen sinopsis')
            .sort({ titulo: 1 });
};

export const createObra = async (data) => Obra.create(data); 

export const findObraById = async (id) => Obra.findById(id);

export const updateObra = async (id, data) => 
    Obra.findByIdAndUpdate(id, data, { new: true, runValidators: true });

export const removeObra = async (id) => Obra.findByIdAndDelete(id);