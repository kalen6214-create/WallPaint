import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuid } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 5000;
const dataDir = path.join(__dirname, 'data');
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });
const usersFile = path.join(dataDir, 'users.json');
const projectsFile = path.join(dataDir, 'projects.json');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
const write = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`)
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 }, fileFilter: (_req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true); else cb(new Error('Only image files are allowed'));
}});

app.get('/api/health', (_req, res) => res.json({ success: true, message: 'WallPaint API is running' }));
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
  const users = read(usersFile);
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ message: 'Email already registered' });
  const user = { id: uuid(), name, email, password, createdAt: new Date().toISOString() };
  users.push(user); write(usersFile, users);
  res.status(201).json({ message: 'Registration successful', user: { id: user.id, name, email } });
});
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = read(usersFile).find(u => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email } });
});
app.post('/api/upload', upload.single('roomImage'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Please choose an image' });
  res.status(201).json({ imageUrl: `http://localhost:${PORT}/uploads/${req.file.filename}`, filename: req.file.filename });
});
app.get('/api/projects', (req, res) => {
  const { userId } = req.query;
  res.json(read(projectsFile).filter(p => !userId || p.userId === userId));
});
app.post('/api/projects', (req, res) => {
  const { userId, title, imageUrl, color, overlay } = req.body;
  if (!title || !imageUrl || !color) return res.status(400).json({ message: 'Title, image and colour are required' });
  const projects = read(projectsFile);
  const project = { id: uuid(), userId: userId || 'guest', title, imageUrl, color, overlay: overlay || { x: 10, y: 15, width: 75, height: 55 }, createdAt: new Date().toISOString() };
  projects.unshift(project); write(projectsFile, projects);
  res.status(201).json({ message: 'Project saved', project });
});
app.delete('/api/projects/:id', (req, res) => {
  const projects = read(projectsFile); const next = projects.filter(p => p.id !== req.params.id);
  if (next.length === projects.length) return res.status(404).json({ message: 'Project not found' });
  write(projectsFile, next); res.json({ message: 'Project deleted' });
});
app.use((err, _req, res, _next) => res.status(400).json({ message: err.message || 'Something went wrong' }));
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
