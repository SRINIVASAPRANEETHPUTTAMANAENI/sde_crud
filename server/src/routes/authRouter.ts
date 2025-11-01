// /server/src/routes/authRouter.ts

import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../db/prismaClient';
import { generateToken } from '../auth/jwtService';

const authRouter = Router();
const SALT_ROUNDS = 10;

// --- DANGER: ADMIN/INITIAL USER SETUP ROUTE (REMOVE IN PRODUCTION) ---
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
      data: {
        email,
        password: hashedPassword,
        name,
        roleId: role.id,
      },
    });

    res.status(201).json({ message: 'User created successfully', userId: user.id });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// --- Login Route ---
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. Find user and include their role name
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 2. Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 3. Generate token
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