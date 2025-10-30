import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import projectsRouter from './routes/projects.js';
import usersRouter from './routes/users.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/projects', projectsRouter);
app.use('/api/users', usersRouter);

app.get('/', (req, res) => res.send('VITSync API running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
