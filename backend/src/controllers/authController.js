import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
  notes: user.notes || [],
});

export const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const normalizedRole = role.toLowerCase();
  if (!['teacher', 'student'].includes(normalizedRole)) {
    return res.status(400).json({ message: 'Role must be teacher or student' });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const user = await User.create({
    name,
    email,
    password,
    role: normalizedRole,
  });

  res.status(201).json({
    user: publicUser(user),
    token: generateToken({ id: user._id }),
  });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password || ''))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({
    user: publicUser(user),
    token: generateToken({ id: user._id }),
  });
};

export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ user: publicUser(user) });
};

