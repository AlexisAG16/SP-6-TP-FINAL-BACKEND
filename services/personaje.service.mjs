import * as repository from '../repository/personaje.repository.mjs';
// import eliminado: getEnrichedDescription

export const getPersonajesList = async (queryParams) => {
    // Saneamiento y valores por defecto para paginación
    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 8; // Tu frontend usa 8 por defecto
    
    const results = await repository.findPersonajes({
        nombre: queryParams.nombre,
        tipo: queryParams.tipo,
        page,
        limit
    });
    
    return results;
};

export const createNewPersonaje = async (personajeData) => {
    // La validación de unicidad y formato se realiza en el middleware
    const dataToCreate = {
        ...personajeData,
        nombre: personajeData.nombre?.trim(),
        descripcion: personajeData.descripcion || '',
        obra: personajeData.obra || personajeData.obraID || null
    };
    const newPersonaje = await repository.create(dataToCreate);
    return newPersonaje;
};

// Funciones CRUD simples
export const getPersonajeDetails = async (id) => repository.findById(id);
export const updatePersonaje = async (id, data) => {
    // Soportar campo legacy obraID al actualizar
    const updatePayload = { ...data };
    if (updatePayload.obraID && !updatePayload.obra) {
        updatePayload.obra = updatePayload.obraID;
        delete updatePayload.obraID;
    }
    return repository.update(id, updatePayload);
};
export const deletePersonaje = async (id) => repository.remove(id);