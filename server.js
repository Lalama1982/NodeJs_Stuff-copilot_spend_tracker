const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const bodyParser = require('body-parser');
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const LocalStrategy = require('passport-local').Strategy;
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const dotenv = require('dotenv');
const { pool, query } = require('./db');

dotenv.config();

const PORT = process.env.PORT || 3000;

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(helmet());
app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(
  session({
    store: new pgSession({ pool }),
    secret: process.env.SESSION_SECRET || 'secretdev',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 30 * 24 * 60 * 60 * 1000 }
  })
);

app.use(passport.initialize());
app.use(passport.session());

// Passport serialization
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const res = await query('SELECT * FROM users WHERE id=$1', [id]);
    done(null, res.rows[0] || null);
  } catch (err) {
    done(err);
  }
});

// GitHub strategy
passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      callbackURL: process.env.GITHUB_CALLBACK_URL || `http://localhost:${PORT}/auth/github/callback`
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const githubId = profile.id;
        const username = profile.username;
        const displayName = profile.displayName || username;
        const email = (profile.emails && profile.emails[0] && profile.emails[0].value) || null;

        const existing = await query('SELECT * FROM users WHERE github_id=$1', [githubId]);
        if (existing.rows.length) return done(null, existing.rows[0]);

        const ins = await query(
          'INSERT INTO users (github_id, username, display_name, email) VALUES ($1,$2,$3,$4) RETURNING *',
          [githubId, username, displayName, email]
        );
        return done(null, ins.rows[0]);
      } catch (err) {
        return done(err);
      }
    }
  )
);

// Local override admin login (simple)
passport.use(
  new LocalStrategy(async (username, password, done) => {
    const adminUser = process.env.ADMIN_USERNAME;
    const adminPass = process.env.ADMIN_PASSWORD;
    if (adminUser && adminPass && username === adminUser && password === adminPass) {
      // Ensure a user record exists for admin override
      try {
        const res = await query('SELECT * FROM users WHERE username=$1', [adminUser]);
        if (res.rows.length) return done(null, res.rows[0]);
        const ins = await query('INSERT INTO users (username, display_name) VALUES ($1,$2) RETURNING *', [adminUser, adminUser]);
        return done(null, ins.rows[0]);
      } catch (err) {
        return done(err);
      }
    }
    return done(null, false, { message: 'Invalid credentials' });
  })
);

function ensureAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  res.redirect('/login');
}

// Routes
app.get('/', (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('index', { user: req.user });
});

app.get('/login', (req, res) => res.render('login', { user: req.user, error: null }));

app.post('/login', passport.authenticate('local', { failureRedirect: '/login' }), (req, res) => {
  res.redirect('/dashboard');
});

app.get('/auth/github', passport.authenticate('github', { scope: ['user:email'] }));
app.get('/auth/github/callback', passport.authenticate('github', { failureRedirect: '/login' }), (req, res) => {
  res.redirect('/dashboard');
});

app.get('/logout', (req, res) => {
  req.logout(() => {});
  res.redirect('/');
});

app.get('/dashboard', ensureAuth, async (req, res) => {
  res.render('dashboard', { user: req.user });
});

// API: list expenses
app.get('/api/expenses', ensureAuth, async (req, res) => {
  try {
    const result = await query('SELECT * FROM expenses WHERE user_id=$1 ORDER BY spent_on DESC, created_at DESC', [req.user.id]);
    res.json({ success: true, expenses: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// add expense
app.post('/expenses', ensureAuth, async (req, res) => {
  const { amount, category, note, spent_on } = req.body;
  try {
    await query(
      'INSERT INTO expenses (user_id, amount, category, note, spent_on) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, amount, category || null, note || null, spent_on || new Date()]
    );
    res.redirect('/dashboard');
  } catch (err) {
    res.status(500).send('Error saving expense: ' + err.message);
  }
});

// delete expense (POST)
app.post('/expenses/delete', ensureAuth, async (req, res) => {
  const { id } = req.body;
  try {
    await query('DELETE FROM expenses WHERE id=$1 AND user_id=$2', [id, req.user.id]);
    res.redirect('/dashboard');
  } catch (err) {
    res.status(500).send('Error deleting expense');
  }
});

// quick health
app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
