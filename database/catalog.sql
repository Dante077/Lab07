BEGIN;

CREATE TABLE IF NOT EXISTS categories (
    id   INTEGER PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    name        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    price       INTEGER NOT NULL CHECK (price > 0),
    image       VARCHAR(100) NOT NULL
);

INSERT INTO categories (id, name) VALUES
    (1, 'Фотоаппараты'),
    (2, 'Объективы'),
    (3, 'Свет')
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (category_id, name, description, price, image) VALUES
    (1, 'Canon EOS R5', 'Беззеркальная камера · Body', 289990, 'canon-eos-r5.webp'),
    (1, 'Nikon Z6 III', 'Беззеркальная камера · Body', 159990, 'nikon-z6-iii.webp'),
    (1, 'Canon EOS 5D Mark IV', 'Зеркальная камера · Body', 189990, 'canon-eos-5d.webp'),
    (2, 'Canon RF 24–70 mm', 'Универсальный зум · Canon RF', 209990, 'canon-rf-24-70.webp'),
    (2, 'Sony 24–70 mm GM', 'Универсальный зум · Sony E', 179990, 'sony-24-70-gm.webp'),
    (3, 'Godox V860 III', 'Накамерная вспышка', 24990, 'godox-v860-iii.webp')
ON CONFLICT (name) DO NOTHING;

COMMIT;
