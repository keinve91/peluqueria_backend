import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { login, verificarToken } from './controllers/auth';
import { guardarTrabajo, obtenerEstadisticas } from './controllers/peluqueria';

const app = new Hono<{ Bindings: { MONGO_URI: string } }>();

app.use('/*', cors());

app.get('/', (c) => c.text('Backend Peluquería Activo 💈'));

app.post('/api/login', login);

app.post('/api/trabajos', verificarToken, guardarTrabajo);

app.get('/api/estadisticas', obtenerEstadisticas);
export default app;