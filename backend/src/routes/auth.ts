import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { env } from '../env.js';

export const authRouter = Router();

const LoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = LoginSchema.parse(req.body);

    const result = await pool.query(
      'SELECT id, username, password_hash, role, scout_id FROM users WHERE username = $1',
      [username]
    );

    const user = result.rows[0] as
      | { id: string; username: string; password_hash: string; role: 'admin' | 'scout'; scout_id: string | null }
      | undefined;

    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { sub: user.id, role: user.role, username: user.username, scoutId: user.scout_id ?? undefined },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({ token, role: user.role, username: user.username, scoutId: user.scout_id ?? undefined });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', (req: Request, res: Response) => {
  const authHeader = req.header('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing Authorization header' });
  }

  const token = authHeader.slice('Bearer '.length);
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { role: 'admin' | 'scout'; username: string; scoutId?: string };
    return res.json({ role: decoded.role, username: decoded.username, scoutId: decoded.scoutId });
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
});
