require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');

const app = express();


// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

// Necesario para leer POST (x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// --- BASE DE DATOS SIMPLIFICADA (MEMORIA) ---
let urls = [];
let counter = 1;

// --- POST /api/shorturl ---
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;

  try {
    const parsedUrl = new URL(originalUrl);

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return res.json({ error: "invalid url" });
    }

    dns.lookup(parsedUrl.hostname, (err) => {
      if (err) {
        return res.json({ error: "invalid url" });
      }

      const shortUrl = counter++;
      urls.push({ short: shortUrl, original: originalUrl });

      return res.json({
        original_url: originalUrl,
        short_url: shortUrl
      });
    });

  } catch (e) {
    return res.json({ error: "invalid url" });
  }
});

// --- GET /api/shorturl/:short_url ---
app.get('/api/shorturl/:short', (req, res) => {
  const short = Number(req.params.short);

  const found = urls.find(u => u.short === short);

  if (!found) {
    return res.json({ error: "No short URL found" });
  }

  return res.redirect(found.original);
});

// Hello example
app.get('/api/hello', function (req, res) {
  res.json({ greeting: 'hello API' });
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
