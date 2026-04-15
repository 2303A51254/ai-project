const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const USERS_FILE = 'users.json';
const BOOKINGS_FILE = 'bookings.json';

function readJSON(file) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ─── ADMIN LOGIN ───────────────────────────────────────────
app.post('/admin/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'reddyevents2026@gmail.com' && password === 'nandhureddy@2006') {
    res.json({ success: true, message: 'Admin login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  }
});

// ─── USER REGISTER ─────────────────────────────────────────
app.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: 'All fields required' });
  const users = readJSON(USERS_FILE);
  if (users.find(u => u.email === email))
    return res.status(409).json({ success: false, message: 'Email already registered' });
  users.push({ name, email, password });
  writeJSON(USERS_FILE, users);
  res.json({ success: true, message: 'Registered successfully! Please login.' });
});

// ─── USER LOGIN ────────────────────────────────────────────
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const users = readJSON(USERS_FILE);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });
  res.json({ success: true, name: user.name, email: user.email });
});

// ─── BOOK APPOINTMENT ──────────────────────────────────────
app.post('/book', (req, res) => {
  const { email, eventName, date, phone } = req.body;
  if (!email || !eventName || !date || !phone)
    return res.status(400).json({ success: false, message: 'All fields required' });
  const bookings = readJSON(BOOKINGS_FILE);
  const newId = bookings.length > 0 ? Math.max(...bookings.map(b => b.id || 0)) + 1 : 1;
  bookings.push({ id: newId, email, eventName, date, phone, status: 'pending', bookedAt: new Date().toISOString() });
  writeJSON(BOOKINGS_FILE, bookings);
  res.json({ success: true, message: 'Appointment booked successfully!' });
});

// ─── GET USER BOOKINGS ─────────────────────────────────────
app.get('/bookings/:email', (req, res) => {
  const bookings = readJSON(BOOKINGS_FILE);
  res.json(bookings.filter(b => b.email === req.params.email));
});

// ─── ADMIN: GET ALL BOOKINGS ───────────────────────────────
app.get('/admin/bookings', (req, res) => {
  res.json(readJSON(BOOKINGS_FILE));
});

// ─── ADMIN: MARK BOOKING COMPLETE ─────────────────────────
app.post('/admin/booking/complete', (req, res) => {
  const { id } = req.body;
  const bookings = readJSON(BOOKINGS_FILE);
  const booking = bookings.find(b => b.id === id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  booking.status = 'completed';
  booking.completedAt = new Date().toISOString();
  writeJSON(BOOKINGS_FILE, bookings);
  res.json({ success: true, message: 'Marked as completed' });
});

// ─── ADMIN: GET ALL USERS ──────────────────────────────────
app.get('/admin/users', (req, res) => {
  const users = readJSON(USERS_FILE).map(u => ({ name: u.name, email: u.email }));
  res.json(users);
});

app.listen(3001, () => console.log('✅ Reddy Events server running on http://localhost:3001'));
