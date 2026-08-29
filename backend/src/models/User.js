import { db } from "../config/db.js";

export const User = {
  findByEmail(email) {
    const data = db.readData();
    return data.users.find((u) => u.email === email) || null;
  },

  findById(id) {
    const data = db.readData();
    const user = data.users.find((u) => u.id === id);
    if (!user) return null;
    // never return the password hash to callers
    const { password_hash, ...safeUser } = user;
    return safeUser;
  },

  create({ name, email, passwordHash }) {
    const data = db.readData();
    const user = {
      id: data.nextId,
      name: name || null,
      email,
      password_hash: passwordHash,
      plan: "free",
      created_at: new Date().toISOString(),
    };
    data.users.push(user);
    data.nextId += 1;
    db.writeData(data);
    return this.findById(user.id);
  },
};
