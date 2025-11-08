import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createRoutesRouter } from '../../adapters/inbound/http/routes';
import { createBankingRouter } from '../../adapters/inbound/http/banking';
import { createPoolsRouter } from '../../adapters/inbound/http/pools';


dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', createRoutesRouter());
app.use('/api', createBankingRouter());
app.use('/api', createPoolsRouter());

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});

export { app };
