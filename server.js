const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'users.db');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Ошибка базы:', err.message);
  } else {
    console.log('База данных подключена (файл users.db)');
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    email TEXT NOT NULL,
    product_name TEXT NOT NULL,
    price TEXT NOT NULL,
    order_date DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS admin_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    price TEXT,
    image_url TEXT,
    position INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

app.get('/admin/cards', (req, res) => {
  db.all(`SELECT * FROM admin_cards ORDER BY position ASC`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/admin/cards', (req, res) => {
  const { name, category, description, price, image_url, position } = req.body || {};
  if (!name || !category) {
    return res.status(400).json({ error: 'Name and Category are required' });
  }
  const sql = `INSERT INTO admin_cards (name, category, description, price, image_url, position) VALUES (?, ?, ?, ?, ?, ?)`;
  db.run(sql, [name, category, description, price, image_url, position || 0], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, message: 'Card added' });
  });
});

app.delete('/admin/cards/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM admin_cards WHERE id = ?`, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Card deleted' });
  });
});

app.post('/place-order', (req, res) => {
  const { username, email, product_name, price } = req.body || {};

  if (!username || !email || !product_name || !price) {
    return res.status(400).json({ error: 'Не хватает данных для оформления заказа' });
  }

  const sql = `INSERT INTO orders (username, email, product_name, price) VALUES (?, ?, ?, ?)`;
  db.run(sql, [username, email, product_name, price], function (err) {
    if (err) {
      console.error('Ошибка при сохранении заказа:', err.message);
      return res.status(500).json({ error: 'Ошибка при сохранении заказа' });
    }

    res.json({ message: 'Заказ успешно оформлен и сохранен в базе!', orderId: this.lastID });
  });
});

app.post('/register', (req, res) => {
  const { username, email, password } = req.body || {};

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Заполни все поля' });
  }

  const sql = `INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`;
  db.run(sql, [username, email, password], function (err) {
    if (err) {
      return res.status(400).json({ error: 'Такой логин уже занят!' });
    }

    res.json({ message: 'Успешно! Ты в базе данных.' });
  });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: 'Заполни логин и пароль' });
  }

  const sql = `SELECT id, username, email FROM users WHERE username = ? AND password_hash = ?`;
  db.get(sql, [username, password], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    res.json({ message: 'Добро пожаловать!', user });
  });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен! Адрес: http://localhost:${PORT}`);
});
