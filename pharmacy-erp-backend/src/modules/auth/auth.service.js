import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import {
  findUserByEmail,
  createUser
} from './auth.repository.js';

export const registerUser = async (data) => {

  const existingUser =
    await findUserByEmail(data.email);

  if (existingUser) {
    throw new Error(
      'User already exists'
    );
  }

  const hashedPassword =
    await bcrypt.hash(
      data.password,
      10
    );

  const user =
    await createUser({
      username: data.username,
      email: data.email,
      password: hashedPassword,
      roleId: data.roleId
    });

  return user;
};

export const loginUser = async (data) => {
  const user = await findUserByEmail(data.email);

  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      roleId: user.roleId
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    }
  );

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      isActive: user.isActive,
      roleId: user.roleId
    },
    token
  };
};