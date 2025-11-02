// /server/src/routes/authRouter.ts

import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../db/prismaClient';
import { generateToken } from '../auth/jwtService';

const authRouter = Router();
const SALT_ROUNDS = 10;

// --- DANGER: ADMIN/INITIAL USER SETUP ROUTE (REMOVE IN PRODUCTION) ---
// This is used ONLY to create the first users and set up the Admin role.
authRouter.post('/signup', async (req: Request, res: Response) => {
  try {
    const { email, password, name, roleName } = req.body;

    // 1. Find or create the role (e.g., "Admin")
    let role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) {
      role = await prisma.role.create({ data: { name: roleName } });
    }

    // 2. Hash the password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // 3. Create the user
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, roleId: role.id },
      include: { role: true }
    });

    // 4. Generate token and log them in
    const token = generateToken({ userId: user.id, roleName: user.role.name });

    res.status(201).json({ 
        message: 'User created successfully', 
        token,
        user: { id: user.id, name: user.name, role: user.role.name } 
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create user. Email may already be in use.' });
  }
});

// --- Login Route ---
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken({
      userId: user.id,
      roleName: user.role.name,
    });

    res.json({ token, user: { id: user.id, name: user.name, role: user.role.name } });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

export default authRouter;
