import * as ObraRepository from '../repository/obra.repository.mjs';

export const findAllObras = async () => {
    return ObraRepository.findAllObras();
};

export const createObra = async (data) => {
    return ObraRepository.createObra({ ...data, titulo: data.titulo?.trim() });
};

export const findObraById = async (id) => {
    return ObraRepository.findObraById(id);
};

export const updateObra = async (id, data) => {
    return ObraRepository.updateObra(id, data);
};

export const removeObra = async (id) => {
    
    return ObraRepository.removeObra(id);
};