import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email aur password zaroori hain." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password kam se kam 6 characters ka ho." });
    }
    if (User.findByEmail(email)) {
      return res.status(409).json({ error: "Is email se account pehle se maujood hai." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = User.create({ name: name || null, email, passwordHash });
    const token = signToken(user);

    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const row = User.findByEmail(email);

    if (!row) {
      return res.status(401).json({ error: "Ghalat email ya password." });
    }

    const ok = await bcrypt.compare(password, row.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Ghalat email ya password." });
    }

    const user = User.findById(row.id);
    const token = signToken(user);

    res.json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  }
}

export function me(req, res) {
  // req.user is attached by the requireAuth middleware
  const user = User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: "User nahi mila." });
  res.json({ user });
}
