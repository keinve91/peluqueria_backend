import { MongoClient, Db, ServerApiVersion } from 'mongodb';

let client: MongoClient | null = null;

export async function connectDB(env: any): Promise<Db> {
  // Si no existe el cliente, lo creamos con opciones anti-congelamiento
  if (!client) {
    client = new MongoClient(env.MONGO_URI, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      connectTimeoutMS: 3000, 
      serverSelectionTimeoutMS: 3000,
      socketTimeoutMS: 5000,
    });
    
    try {
      await client.connect();
      console.log('✅ Conexión establecida a Atlas');
    } catch (e) {
      console.error('❌ Error conectando a Atlas:', e);
      client = null; // Reseteamos para reintentar en la proxima
      throw e;
    }
  }
  return client.db('GestionPeluqueria'); 
}