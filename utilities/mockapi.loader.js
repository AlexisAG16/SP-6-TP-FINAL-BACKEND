import axios from 'axios';
import Obra from '../models/obra.model.mjs';

const MOCKAPI_URL = 'https://6913b179f34a2ff1170ce510.mockapi.io/obras';

/**
 * Carga las obras desde MockAPI solo si no existen en la base de datos (por título).
 * Inserta solo las que no existen. Si todas existen, muestra mensaje.
 */
export const cargarObrasDesdeMockApi = async () => {
  try {
    const { data } = await axios.get(MOCKAPI_URL);
    if (!Array.isArray(data) || data.length === 0) {
      return { loaded: false, message: 'No se encontraron datos en MockAPI.' };
    }
    // Adaptar los campos del mockapi a los del modelo
    const obrasAdaptadas = data.map((obra) => ({
      titulo: obra.titulo || obra.title || 'Sin título',
      tipo_obra: obra.tipo_obra || obra.tipo || 'OTROS',
      anio_publicacion: Number(obra.anio_publicacion || obra.anio || 2000),
      genero: obra.genero || 'Fantasía',
      imagen: obra.imagen || obra.image || 'https://placehold.co/400x400/374151/ffffff?text=FANTASY',
      sinopsis: obra.sinopsis || obra.descripcion || 'Sin sinopsis.'
    }));
    // Buscar títulos ya existentes
    const titulos = obrasAdaptadas.map(o => o.titulo);
    const existentes = await Obra.find({ titulo: { $in: titulos } }, 'titulo');
    const titulosExistentes = new Set(existentes.map(o => o.titulo));
    const nuevasObras = obrasAdaptadas.filter(o => !titulosExistentes.has(o.titulo));
    if (nuevasObras.length === 0) {
      return { loaded: false, message: 'Todas las obras del MockAPI ya están cargadas en la base de datos.' };
    }
    await Obra.insertMany(nuevasObras);
    return { loaded: true, message: `Se cargaron ${nuevasObras.length} nuevas obras desde MockAPI.` };
  } catch (error) {
    return { loaded: false, message: 'Error al cargar datos desde MockAPI: ' + error.message };
  }
};
