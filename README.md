# Syed Arslan — Dynamic 3D Portfolio

A full-stack Express.js portfolio with a complete admin panel. Built with modern animations, 3D card effects, and a particle canvas background.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Locally
```bash
npm start
# or for development with auto-reload:
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 3. Admin Panel
Navigate to [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

**Default credentials:**
- Username: `admin`
- Password: `admin123`

> ⚠️ **Change your password immediately** after first login via the Dashboard!

---

## 📁 Project Structure

```
portfolio/
├── server.js              # Express app & all routes
├── vercel.json            # Vercel deployment config
├── package.json
├── data/
│   └── data.json          # All portfolio data (auto-updated by admin)
├── public/
│   ├── css/
│   │   ├── style.css      # Portfolio styles (3D, animations)
│   │   └── admin.css      # Admin panel styles
│   └── js/
│       └── main.js        # Particles, cursor, animations
└── views/
    ├── partials/
    │   ├── header.ejs     # Navbar + canvas
    │   └── footer.ejs     # Footer + scripts
    ├── index.ejs          # Home page
    ├── about.ejs          # About page
    ├── skills.ejs         # Skills page
    ├── projects.ejs       # Projects page
    ├── services.ejs       # Services page
    ├── contact.ejs        # Contact page
    └── admin/
        ├── login.ejs      # Admin login
        ├── dashboard.ejs  # Admin home
        ├── profile.ejs    # Edit profile & contact info
        ├── skills.ejs     # CRUD skills
        ├── projects.ejs   # CRUD projects
        ├── services.ejs   # CRUD services
        └── pages.ejs      # Manage nav pages
```

---

## 🌐 Deploy to Vercel

### Method 1: Vercel CLI
```bash
npm install -g vercel
vercel
```

### Method 2: GitHub + Vercel Dashboard
1. Push this project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your GitHub repo
4. Vercel auto-detects the `vercel.json` config
5. Click **Deploy**

### ⚠️ Important for Vercel Deployment
Vercel uses a **read-only filesystem** at runtime, which means `data.json` changes won't persist between deployments. To fix this for production:

**Option A (Recommended): Use MongoDB Atlas (free)**
- Replace `fs.readFileSync/writeFileSync` in `server.js` with MongoDB calls
- Install `mongoose`: `npm install mongoose`
- Add `MONGODB_URI` to Vercel Environment Variables

**Option B: Use Vercel KV (Redis)**
- Use `@vercel/kv` for key-value storage

**For local development and demos**, the file-based approach works perfectly.

---

## 🔑 Admin Features

| Feature | Description |
|---------|-------------|
| **Profile** | Edit name, bio, phone, emails, social links, stats |
| **Skills** | Add/edit/delete skills with icon, level, category, color |
| **Projects** | Full CRUD with tech stack, links, featured toggle |
| **Services** | Add/edit/delete services with FA icons |
| **Pages** | Toggle nav visibility, rename page labels |
| **Password** | Change admin password from dashboard |

---

## 🎨 Design Features

- **3D floating card** with mouse parallax tilt effect
- **Particle canvas** background with connected dots
- **Custom cursor** with smooth ring follower
- **Skill bars** with scroll-triggered animation
- **Project filter** by category
- **Typing animation** for roles
- **Counter animation** for stats
- **Scroll reveal** for all sections
- Fully **responsive** for mobile/tablet

---

## 📞 Contact Info in Portfolio

Update your contact info at: `/admin/profile`
- Phone number
- Primary email
- Secondary email
- Location
- Social links (GitHub, LinkedIn, Twitter)

These update **live** across all pages instantly.
