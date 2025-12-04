import mongoose from 'mongoose';

const personajeSchema = new mongoose.Schema({
    nombre: 
    { 
        type: String, required: true, trim: true, unique: true 
    },
    tipo: 
    { 
        type: String, required: true, trim: true, enum: ['Vampiro', 'Bruja', 'Mago', 'Licántropo', 'Otro']
    }, // Filtro principal
    obra: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Obra',
        required: false
    },
    clasificacion: { type: String, enum: ['Protagonista', 'Antagonista', 'Aliado', 'Secundario'], default: 'Secundario' },
    imagen: { type: String, default: 'https://placehold.co/400x400/374151/ffffff?text=FANTASY' },
    poderes: { type: [String], default: [] },
    descripcion: { type: String, default: '' }
}, {
    timestamps: true
});

const Personaje = mongoose.model('Personaje', personajeSchema);

export default Personaje;