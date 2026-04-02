const express = require('express');
const session = require('express-session');
const fileUpload = require('express-fileupload');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const MongoStore = require('connect-mongo');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio';

// ─── MongoDB Connection ─────────────────────────────────────────────────────
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ─── Mongoose Schema ────────────────────────────────────────────────────────
const portfolioSchema = new mongoose.Schema({
  profile: { type: Object, default: {} },
  skills: { type: Array, default: [] },
  projects: { type: Array, default: [] },
  services: { type: Array, default: [] },
  pages: { type: Array, default: [] },
  admin: {
    username: { type: String, default: 'admin' },
    password: { type: String, default: '' }
  }
}, { timestamps: true });

const Portfolio = mongoose.model('Portfolio', portfolioSchema);

// ─── Helpers ────────────────────────────────────────────────────────────────
const getData = async () => {
  let doc = await Portfolio.findOne();
  if (!doc) {
    const fs = require('fs-extra');
    const dataPath = path.join(__dirname, 'data/data.json');
    let seedData = {};
    if (fs.existsSync(dataPath)) {
      seedData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    }
    doc = await Portfolio.create(seedData);
    console.log('✅ Database seeded from data.json');
  }
  return doc;
};

const saveData = async (data) => {
  const plain = data.toObject ? data.toObject() : data;
  await Portfolio.findOneAndUpdate({}, plain, { upsert: true, new: true });
};

// ─── Middleware ─────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 } }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'arslan-portfolio-secret-2024',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGO_URI, ttl: 24 * 60 * 60 }),
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

const requireAuth = (req, res, next) => {
  if (req.session.loggedIn) return next();
  res.redirect('/admin/login');
};

app.use(async (req, res, next) => {
  try {
    res.locals.data = await getData();
    res.locals.currentPath = req.path;
    next();
  } catch (err) { next(err); }
});

// ─── Public Routes ──────────────────────────────────────────────────────────
app.get('/', (req, res) => res.render('index'));
app.get('/about', (req, res) => res.render('about'));
app.get('/skills', (req, res) => res.render('skills'));
app.get('/projects', (req, res) => res.render('projects'));
app.get('/services', (req, res) => res.render('services'));
app.get('/contact', (req, res) => res.render('contact'));
app.post('/contact', (req, res) => res.json({ success: true, message: "Message received! I'll get back to you soon." }));

// ─── Admin Auth ─────────────────────────────────────────────────────────────
app.get('/admin/login', (req, res) => {
  if (req.session.loggedIn) return res.redirect('/admin');
  res.render('admin/login', { error: null });
});
app.post('/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const data = await getData();
  if (username === data.admin.username) {
    const match = await bcrypt.compare(password, data.admin.password);
    if (match) { req.session.loggedIn = true; return res.redirect('/admin'); }
  }
  res.render('admin/login', { error: 'Invalid credentials' });
});
app.get('/admin/logout', (req, res) => { req.session.destroy(); res.redirect('/admin/login'); });

// ─── Admin Routes ─────────────────────────────────────────────────────────────
app.get('/admin', requireAuth, (req, res) => res.render('admin/dashboard'));

app.get('/admin/profile', requireAuth, (req, res) => res.render('admin/profile'));
app.post('/admin/profile', requireAuth, async (req, res) => {
  const data = await getData();
  data.profile = { ...data.profile, ...req.body };
  await saveData(data);
  res.redirect('/admin/profile?saved=1');
});

app.get('/admin/skills', requireAuth, (req, res) => res.render('admin/skills'));
app.post('/admin/skills/add', requireAuth, async (req, res) => {
  const data = await getData();
  const { v4: uuidv4 } = require('uuid');
  data.skills.push({ id: uuidv4(), ...req.body, level: parseInt(req.body.level) });
  await saveData(data);
  res.redirect('/admin/skills');
});
app.post('/admin/skills/edit/:id', requireAuth, async (req, res) => {
  const data = await getData();
  const idx = data.skills.findIndex(s => s.id === req.params.id);
  if (idx > -1) data.skills[idx] = { ...data.skills[idx], ...req.body, level: parseInt(req.body.level) };
  await saveData(data);
  res.redirect('/admin/skills');
});
app.post('/admin/skills/delete/:id', requireAuth, async (req, res) => {
  const data = await getData();
  data.skills = data.skills.filter(s => s.id !== req.params.id);
  await saveData(data);
  res.redirect('/admin/skills');
});

app.get('/admin/projects', requireAuth, (req, res) => res.render('admin/projects'));
app.post('/admin/projects/add', requireAuth, async (req, res) => {
  const data = await getData();
  const { v4: uuidv4 } = require('uuid');
  const techArr = req.body.tech ? req.body.tech.split(',').map(t => t.trim()) : [];
  data.projects.push({ id: uuidv4(), ...req.body, tech: techArr, featured: req.body.featured === 'on', image: '' });
  await saveData(data);
  res.redirect('/admin/projects');
});
app.post('/admin/projects/edit/:id', requireAuth, async (req, res) => {
  const data = await getData();
  const idx = data.projects.findIndex(p => p.id === req.params.id);
  if (idx > -1) {
    const techArr = req.body.tech ? req.body.tech.split(',').map(t => t.trim()) : [];
    data.projects[idx] = { ...data.projects[idx], ...req.body, tech: techArr, featured: req.body.featured === 'on' };
  }
  await saveData(data);
  res.redirect('/admin/projects');
});
app.post('/admin/projects/delete/:id', requireAuth, async (req, res) => {
  const data = await getData();
  data.projects = data.projects.filter(p => p.id !== req.params.id);
  await saveData(data);
  res.redirect('/admin/projects');
});

app.get('/admin/services', requireAuth, (req, res) => res.render('admin/services'));
app.post('/admin/services/add', requireAuth, async (req, res) => {
  const data = await getData();
  const { v4: uuidv4 } = require('uuid');
  data.services.push({ id: uuidv4(), ...req.body });
  await saveData(data);
  res.redirect('/admin/services');
});
app.post('/admin/services/edit/:id', requireAuth, async (req, res) => {
  const data = await getData();
  const idx = data.services.findIndex(s => s.id === req.params.id);
  if (idx > -1) data.services[idx] = { ...data.services[idx], ...req.body };
  await saveData(data);
  res.redirect('/admin/services');
});
app.post('/admin/services/delete/:id', requireAuth, async (req, res) => {
  const data = await getData();
  data.services = data.services.filter(s => s.id !== req.params.id);
  await saveData(data);
  res.redirect('/admin/services');
});

app.get('/admin/pages', requireAuth, (req, res) => res.render('admin/pages'));
app.post('/admin/pages/edit/:id', requireAuth, async (req, res) => {
  const data = await getData();
  const idx = data.pages.findIndex(p => p.id === req.params.id);
  if (idx > -1) data.pages[idx] = { ...data.pages[idx], label: req.body.label, visible: req.body.visible === 'on' };
  await saveData(data);
  res.redirect('/admin/pages');
});

app.post('/admin/change-password', requireAuth, async (req, res) => {
  const data = await getData();
  data.admin.password = await bcrypt.hash(req.body.newPassword, 10);
  await saveData(data);
  res.redirect('/admin?changed=1');
});

// ─── Init ───────────────────────────────────────────────────────────────────
mongoose.connection.once('open', async () => {
  try {
    const data = await getData();
    if (!data.admin.password || data.admin.password === '$2a$10$YourHashedPasswordHere') {
      data.admin.password = await bcrypt.hash('admin123', 10);
      await saveData(data);
      console.log('✅ Default admin password set: admin123');
    }
  } catch (e) { console.error('Init error:', e); }
});

app.listen(PORT, () => console.log(`🚀 Portfolio running at http://localhost:${PORT}`));
module.exports = app;
