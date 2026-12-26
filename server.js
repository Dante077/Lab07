const express = require('express');
const path = require('node:path');
const { Pool } = require('pg');

const app = express();
const port = Number(process.env.PORT || 3000);

// Драйвер pg сам читает параметры PGHOST, PGUSER и другие из окружения.
const pool = new Pool({ connectionTimeoutMillis: 5000 });

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/catalog', async (req, res) => {
  try {
    const categories = await pool.query('SELECT id, name FROM categories ORDER BY id');
    const products = await pool.query(`
      SELECT p.id, p.name, p.description, p.price, p.image,
             p.category_id, c.name AS category
      FROM products AS p
      JOIN categories AS c ON c.id = p.category_id
      ORDER BY p.id
    `);

    res.json({ categories: categories.rows, products: products.rows });
  } catch (error) {
    console.error('Ошибка загрузки каталога:', error.message);
    res.status(500).json({ error: 'Не удалось загрузить каталог.' });
  }
});

pool.on('error', error => {
  console.error('Ошибка соединения с PostgreSQL:', error.message);
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Сайт «Фокус» запущен на http://127.0.0.1:${port}`);
});
