import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Products (Stationery > Notebooks)
import { ref, get } from 'firebase/database';
import { db } from './firebaase';  // Note: fix typo from 'firebaase' to 'firebase'

type NotebookProduct = {
  id: string;
  name: string;
  cp: number;
  image: string;
  uom?: string;
  code?: string;
  description?: string;
  op?: string;
  quantity?: string;
};

async function fetchNotebooks(): Promise<NotebookProduct[]> {
  try {
    const snapshot = await get(ref(db, 'products/stationery/notebooks'));
    const val = snapshot.val();
    
    console.log('📦 Raw data from Firebase:', val); // Debug log
    
    if (!val) return [];

    // Handle array format
    if (Array.isArray(val)) {
      return val
        .map((item, idx) => {
          if (!item) return null;
          return {
            id: String(item.id || item.name || idx),
            name: String(item.name || item.id || 'Unnamed'),
            cp: typeof item.cp === 'string' ? parseInt(item.cp) : (item.cp || 0),
            image: String(item.image || ''),
            uom: item.uom ? String(item.uom) : undefined,
            code: item.code ? String(item.code) : undefined,
            description: item.description ? String(item.description) : undefined,
            op: item.op ? String(item.op) : undefined,
            quantity: item.quantity ? String(item.quantity) : undefined,
          } as NotebookProduct;
        })
        .filter(Boolean) as NotebookProduct[];
    }

    // Handle object format (key-value pairs)
    return Object.entries(val as Record<string, any>).map(([key, item]) => {
      const anyItem: any = item ?? {};
      return {
        id: String(anyItem.id || anyItem.name || key),
        name: String(anyItem.name || anyItem.id || key),
        cp: typeof anyItem.cp === 'string' ? parseInt(anyItem.cp) : (anyItem.cp || 0),
        image: String(anyItem.image || ''),
        uom: anyItem.uom ? String(anyItem.uom) : undefined,
        code: anyItem.code ? String(anyItem.code) : undefined,
        description: anyItem.description ? String(anyItem.description) : undefined,
        op: anyItem.op ? String(anyItem.op) : undefined,
        quantity: anyItem.quantity ? String(anyItem.quantity) : undefined,
      } as NotebookProduct;
    });
  } catch (error) {
    console.error('Error fetching notebooks:', error);
    throw error;
  }
}

app.get('/api/products/stationery/notebooks', async (req, res) => {
  try {
    const notebooks = await fetchNotebooks();
    console.log(`✅ Sending ${notebooks.length} notebooks to client`);
    res.json(notebooks);
  } catch (err: any) {
    console.error('❌ Error in /api/products/stationery/notebooks:', err);
    res.status(500).json({ message: 'Failed to load notebooks', error: err.message });
  }
});

// Error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});