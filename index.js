import dotenv from 'dotenv';

dotenv.config();
import express from 'express';
import { deleteS3Object } from './deleteS3Object.js';
import { uploadToS3 } from './uploadToS3.js';

const app = express();
const port = 5000;

app.use(express.json());
app.delete('/delete',deleteS3Object);
app.put('/upload', uploadToS3);

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});