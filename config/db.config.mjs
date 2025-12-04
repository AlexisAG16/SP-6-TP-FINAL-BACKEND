import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        console.warn('⚠️  MONGO_URI no está definido. Se omitirá la conexión a MongoDB en este entorno.');
        return false;
    }

    try {
        const options = {};
        if (process.env.MONGO_DB_NAME) options.dbName = process.env.MONGO_DB_NAME;
        const conn = await mongoose.connect(process.env.MONGO_URI, options);
        console.log(`✅ MongoDB conectado: ${conn.connection.host} (BD: ${conn.connection.name})`);
    } catch (error) {
        console.error(`❌ Error de conexión a MongoDB: ${error.message}`);
        console.warn('Continuando sin conexión a la base de datos (modo desarrollo).');
        return false;
    }
};

export default connectDB;