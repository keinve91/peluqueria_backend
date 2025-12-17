import { Context } from 'hono';
import { connectDB } from '../database';

export const guardarTrabajo = async (c: Context) => {
    try {
        const body = await c.req.json();
        const db = await connectDB(c.env);

        if (!body.precio) {
            return c.json({ status: 0, msg: "Falta indicar el precio" }, 400);
        }

        const descripcionFinal = body.tipo === 'corte' ? "Corte" : "Varios";

        const nuevoTrabajo = {
            tipo: body.tipo,
            precio: Number(body.precio),
            descripcion: descripcionFinal,
            fecha: new Date() // Se guarda con fecha y hora exacta
        };

        await db.collection('trabajos').insertOne(nuevoTrabajo);

        return c.json({ status: 1, msg: "Trabajo guardado", trabajo: nuevoTrabajo });

    } catch (error) {
        return c.json({ status: 0, msg: "Error al guardar: " + error }, 500);
    }
};

export const obtenerEstadisticas = async (c: Context) => {
    try {
        const db = await connectDB(c.env);
        const collection = db.collection('trabajos');

        const hoy = new Date();

        // Tiempos exactos
        const inicioDia = new Date(hoy); inicioDia.setHours(0, 0, 0, 0);
        
        const inicioSemana = new Date(hoy);
        const diaSemana = inicioSemana.getDay(); 
        const diff = diaSemana === 0 ? 6 : diaSemana - 1;
        inicioSemana.setDate(hoy.getDate() - diff); inicioSemana.setHours(0, 0, 0, 0);

        const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1); inicioMes.setHours(0, 0, 0, 0);

        const calcular = async (fechaInicio: Date) => {
            const resultados = await collection.aggregate([
                { $match: { fecha: { $gte: fechaInicio } } },
                {
                    $group: {
                        _id: null,
                        // Suma todo el dinero
                        totalPlata: { $sum: { $ifNull: ["$precio", 0] } },
                        
                        // Cuenta solo los cortes
                        cantidadCortes: {
                            $sum: { $cond: [{ $eq: ["$tipo", "corte"] }, 1, 0] }
                        },

                        // Cuenta solo los "varios" (NUEVO)
                        cantidadVarios: {
                            $sum: { $cond: [{ $eq: ["$tipo", "varios"] }, 1, 0] }
                        },

                        // Cuenta TODO (Cortes + Varios) (NUEVO)
                        cantidadTotal: { $sum: 1 } 
                    }
                }
            ]).toArray();

            // Devolvemos estructura completa
            return resultados[0] ?? { 
                totalPlata: 0, 
                cantidadCortes: 0, 
                cantidadVarios: 0, 
                cantidadTotal: 0 
            };
        };

        const [dia, semana, mes] = await Promise.all([
            calcular(inicioDia),
            calcular(inicioSemana),
            calcular(inicioMes)
        ]);

        return c.json({
            status: 1,
            dia,
            semana,
            mes
        });

    } catch (error) {
        console.error(error);
        return c.json({ status: 0, error: String(error) }, 500);
    }
};
