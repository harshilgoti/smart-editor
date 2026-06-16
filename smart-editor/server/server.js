import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import autocompleteRouter from './routes/autocomplete.js';

dotenv.config();

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/autocomplete', autocompleteRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
