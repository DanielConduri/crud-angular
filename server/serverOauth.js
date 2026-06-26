import express from 'express';
import { google } from 'googleapis';

const app = express();
const port = 3000;

// Configuración OAuth2
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = 'http://localhost:3000/oauth2callback'; // o el que configures


const oAuth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

// URL para iniciar autorización
app.get('/auth', (req, res) => {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline', // importante para obtener refresh token
    scope: ['https://mail.google.com/'], // permisos Gmail
    prompt: 'consent',       // fuerza que se genere refresh token
  });
  res.redirect(authUrl); // redirige al usuario a Google
});

// Endpoint que recibe el código de Google
app.get('/oauth2callback', async (req, res) => {
  const code = req.query.code
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    // Guardar refresh_token en base de datos o .env
    console.log('Refresh Token:', tokens.refresh_token);
    res.send('Autorización completada. Revisa la consola para el refresh_token.');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error obteniendo tokens');
  }
});

app.listen(port, () => console.log(`Servidor escuchando en http://localhost:${port}`));
