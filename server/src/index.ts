import "dotenv/config";
import { syncQueue } from "./ingestion/syncWorker";
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Pool } from 'pg';

const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost';

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && origin !== allowedOrigin) {
    res.status(403).json({ error: 'Origin not allowed' });
    return;
  }
  next();
});

app.use(cors({
  origin: allowedOrigin,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10kb' }));

const publicApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Try again in 15 minutes.' }
});

const strictActionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded. Try again in 1 hour.' }
});

app.use('/api/', publicApiLimiter);
app.use('/api/admin/', strictActionLimiter);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'healthy', database: 'connected' });
  } catch {
    res.status(500).json({ status: 'unhealthy' });
  }
});

const ALLOWED_PROPERTY_TYPES = [
  'all', 'single-family', 'condo', 'townhouse'
];

app.get('/api/properties', async (req: Request, res: Response) => {
  const { minPrice, propertyType } = req.query;
  let query = 'SELECT * FROM properties WHERE 1=1';
  const values: (number | string)[] = [];

  if (minPrice !== undefined && minPrice !== '') {
    if (
      typeof minPrice !== 'string' ||
      !/^\d+$/.test(minPrice) ||
      Number(minPrice) > 100000000
    ) {
      res.status(400).json({ error: 'Invalid minPrice parameter.' });
      return;
    }

    values.push(Number(minPrice));
    query += ` AND price >= $${values.length}`;
  }

  if (propertyType !== undefined && propertyType !== '') {
    if (
      typeof propertyType !== 'string' ||
      !ALLOWED_PROPERTY_TYPES.includes(propertyType.toLowerCase())
    ) {
      res.status(400).json({ error: 'Invalid propertyType parameter.' });
      return;
    }

    if (propertyType.toLowerCase() !== 'all') {
      values.push(propertyType.toLowerCase());
      query += ` AND property_type = $${values.length}`;
    }
  }

  query += ' LIMIT 50';

  try {
    const result = await pool.query(query, values);

    const properties = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      price: row.price,
      bedrooms: row.bedrooms,
      bathrooms: parseFloat(row.bathrooms),
      squareFeet: row.square_feet,
      imageUrl: row.image_url,
      imageAlt: row.image_alt,
      propertyType: row.property_type,
      address: {
        street: row.street,
        city: row.city,
        state: row.state,
        zipCode: row.zip_code
      }
    }));

    res.json(properties);
  } catch {
    res.status(500).json({ error: 'Unable to load properties.' });
  }
});

app.get('/api/sponsors', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM sponsors LIMIT 1');

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'No sponsor available' });
      return;
    }

    const row = result.rows[0];

    res.json({
      id: row.id,
      businessName: row.business_name,
      headline: row.headline,
      ctaText: row.cta_text,
      targetUrl: row.target_url,
      logoUrl: row.logo_url,
      logoAlt: row.logo_alt
    });
  } catch {
    res.status(500).json({ error: 'Unable to load sponsors.' });
  }
});


app.post('/api/admin/trigger-sync', async (req, res) => {
  const adminKey = process.env.ADMIN_API_KEY;

  if (!adminKey || req.headers['x-admin-api-key'] !== adminKey) {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const job = await syncQueue.add('manual-sync', {});
    res.status(202).json({
      message: 'Sync job started',
      jobId: job.id
    });
  } catch {
    res.status(500).json({ error: 'Unable to start sync' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
