import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.config.mjs'; 
import authRoutes from './routes/auth.routes.mjs'; 
import personajeRoutes from './routes/personaje.routes.mjs'; 
import obraRoutes from './routes/obra.routes.mjs'; 

dotenv.config();
connectDB(); 

const corsOptions = {
    origin: process.env.CLIENT_URL, 
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
    optionsSuccessStatus: 204
};

const app = express();

app.use(cors(corsOptions)); 
app.use(express.json()); 

app.use('/api/auth', authRoutes);
app.use('/api/personajes', personajeRoutes);
app.use('/api/obras', obraRoutes); 

app.get('/', (req, res) => {
    res.send('API de Personajes Fantásticos funcionando...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en modo ${process.env.NODE_ENV} en el puerto ${PORT}`);
});