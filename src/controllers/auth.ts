import { Context, Next } from 'hono';
import { connectDB } from '../database';
import jwt from 'jsonwebtoken';

export const login = async (c: Context) => {
    try {
        const body = await c.req.json();
        const db = await connectDB(c.env);
        
        const user = await db.collection('usuarios').findOne({ 
            username: body.username, 
            password: body.password 
        });

        if (!user) {
            return c.json({ status: 0, msg: "Usuario o clave incorrectos" });
        }

        // 3650 días 
        const token = jwt.sign({ id: user._id }, "secretkey", { expiresIn: '3650d' });

        return c.json({
            status: 1,
            msg: "Bienvenido Jefe",
            token: token
        });

    } catch (error) {
        return c.json({ status: 0, msg: "Error técnico" }, 500);
    }
};

export const verificarToken = async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return c.json({ msg: 'Falta Token' }, 401);

    const token = authHeader.split(' ')[1];

    try {
        jwt.verify(token, "secretkey");
        await next();
    } catch (error) {
        return c.json({ msg: 'Token inválido o expirado' }, 401);
    }
};