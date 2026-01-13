import express from 'express';
import { database as db } from './db.ts';

const app = express();

app.use(express.json());

app.get('/health', (_, res) => {
    res.json({ status: 'ok' });
});

app.listen(3000, () => {
    console.log('🚀 Server running on http://localhost:3000');
});

app.post('/login-vulnerable', async (req, res) => {
    const { name, password } = req.body;

    const query = `SELECT * FROM users WHERE name = '${name}' AND password = '${password}'`;
    console.log(`Executing query: ${query}`);

    try {
        if (!db.isOpen) {
            db.open();
            console.log("Open database connection")
        }


        const stmt = db.prepare(query);

        const user = stmt.get();


        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        console.log({
            message: 'Login successful!',
            data: user,
        });
        
        res.status(200).json({
            message: 'Login successful!',
            data: user,
        })

    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ error: 'Erro ao buscar usuários' });
    } finally {
        // db.close();
        // console.log("Close Database Connection")

    }

})

app.post('/login-secure', (req, res) => {
  const { name, password } = req.body

  // Validação básica (defensiva)
  if (!name || !password) {
    return res.status(400).json({
      error: 'Missing credentials'
    })
  }

  try {
    /**
     * Prepared Statement com binding
     * Os valores NUNCA entram como SQL
     */
    const stmt = db.prepare(`
      SELECT id, name
      FROM users
      WHERE name = ?
        AND password = ?
    `)

    /**
     * Binding dos valores
     * SQLite trata os parâmetros como DADOS
     */
    const user = stmt.get(name, password)

    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials'
      })
    }

    return res.status(200).json({
      message: 'Login successful',
      user
    })

  } catch (error) {
    console.error('Secure login error:', error)
    return res.status(500).json({
      error: 'Internal server error'
    })
  }
})
