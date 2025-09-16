const bcrypt = require('bcrypt');

const routes = (fastify, options, done) => {
  fastify.post('/submit-form', async (request, reply) => {
    let name, email, password, fileData = null;

    try {
      const parts = request.parts(); 
    
      for await (const part of parts) {
        if (part.file) {
          const chunks = [];
          for await (const chunk of part.file) {
            chunks.push(chunk);
          }
          fileData = Buffer.concat(chunks);
        } else {
          if (part.fieldname === 'name') name = part.value;
          if (part.fieldname === 'email') email = part.value;
          if (part.fieldname === 'password') password = part.value;
        }
      }

      const data = await fastify.db.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );
        if (data[0].length > 0) {
            return reply.status(400).send({ error: 'Email already exists' });
        }
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      const [result] = await fastify.db.execute(
        'INSERT INTO users (name, email, password, image) VALUES (?, ?, ?, ?)',
        [name, email, hashedPassword, fileData]
      );

      return reply.send({ message: 'Form submitted successfully', userId: result.insertId });

    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Database error' });
    }
  });

  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body;
    try {
      const [rows] = await fastify.db.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );    
        if (rows.length === 0) {
            return reply.status(400).send({ error: 'Invalid email or password' });
        }

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return reply.status(400).send({ error: 'Invalid email or password' });
        }   
        return reply.send({ message: 'Login successful', userId: user.id });
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Database error' });
    }
    });

    fastify.get('/users', async (request, reply) => {
        try {
            const [rows] = await fastify.db.execute('SELECT id, name, email FROM users');
            return reply.send(rows);
        } catch (error) {
            fastify.log.error(error);
            return reply.status(500).send({ error: 'Database error' });
        }
    });

    fastify.get('/uploads/:id', async (request, reply) => {
        const { id } = request.params;
        try {
            const [rows] = await fastify.db.execute('SELECT image FROM users WHERE id = ?', [id]);
            if (rows.length === 0 || !rows[0].image) {
                return reply.status(404).send({ error: 'Image not found' });
            }
            const imageBuffer = rows[0].image;
            reply.header('Content-Type', 'image/jpeg');
            return reply.send(imageBuffer);
        } catch (error){
            fastify.log.error(error);
            return reply.status(500).send({ error: 'Database error' });
        }
    });

    fastify.delete('/users/:id', async (request, reply) => {
        const { id } = request.params;
        try {
            const [result] = await fastify.db.execute('DELETE FROM users WHERE id = ?', [id]);  
            if (result.affectedRows === 0) {
                return reply.status(404).send({ error: 'User not found' });
            }
            return reply.send({ message: 'User deleted successfully' });
        } catch (error) {
            fastify.log.error(error);
            return reply.status(500).send({ error: 'Database error' });
        }
    });

    fastify.get('/about', async (request, reply) => {
        return reply.type('text/html').send('<h1>About Aaplishala</h1><p>Aaplishala is a platform dedicated to providing quality educational resources and tools to students and educators. Our mission is to enhance learning experiences through innovative solutions and community engagement.</p>');
    });
    
  done();
};

module.exports = routes;
