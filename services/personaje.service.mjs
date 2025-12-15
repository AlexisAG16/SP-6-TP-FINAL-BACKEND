import * as repository from '../repository/personaje.repository.mjs';

export const getPersonajesList = async (queryParams) => {

    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 8;
    
    const results = await repository.findPersonajes({
        nombre: queryParams.nombre,
        tipo: queryParams.tipo,
        page,
        limit
    });
    
    return results;
};

export const createNewPersonaje = async (personajeData) => {

    const dataToCreate = {
        ...personajeData,
        nombre: personajeData.nombre?.trim(),
        descripcion: personajeData.descripcion || '',
        obra: personajeData.obra || personajeData.obraID || null
    };
    const newPersonaje = await repository.create(dataToCreate);
    return newPersonaje;
};

export const getPersonajeDetails = async (id) => repository.findById(id);
export const updatePersonaje = async (id, data) => {

    const updatePayload = { ...data };
    if (updatePayload.obraID && !updatePayload.obra) {
        updatePayload.obra = updatePayload.obraID;
        delete updatePayload.obraID;
    }
    return repository.update(id, updatePayload);
};
export const deletePersonaje = async (id) => repository.remove(id);