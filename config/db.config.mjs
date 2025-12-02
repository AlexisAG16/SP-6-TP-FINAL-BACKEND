// config/db.config.mjs

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
    // Si no hay URI configurada, lo permitimos para desarrollo local y devolvemos false
    if (!process.env.MONGO_URI) {
        console.warn('⚠️  MONGO_URI no está definido. Se omitirá la conexión a MongoDB en este entorno.');
        return false;
    }

    try {
        // If you keep the DB name in a separate env var, prefer passing it to mongoose
        // so the connection target is explicit and easier to change during deployments.
        const options = {};
        if (process.env.MONGO_DB_NAME) options.dbName = process.env.MONGO_DB_NAME;
        const conn = await mongoose.connect(process.env.MONGO_URI, options);
        console.log(`✅ MongoDB conectado: ${conn.connection.host} (BD: ${conn.connection.name})`);
    } catch (error) {
        // No forzamos la salida del proceso: solo avisamos y permitimos que el servidor arranque.
        console.error(`❌ Error de conexión a MongoDB: ${error.message}`);
        console.warn('Continuando sin conexión a la base de datos (modo desarrollo).');
        return false;
    }
};

export default connectDB;