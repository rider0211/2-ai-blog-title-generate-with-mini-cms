import express from 'express';
import cors from 'cors';
import routes from './routes.js';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', routes);

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));