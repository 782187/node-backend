const fastify = require('fastify')({ logger: true });
const { Pool } = require('pg'); 
const multipart = require('@fastify/multipart');
const cors = require('@fastify/cors');

fastify.register(multipart);
fastify.register(cors, { 
  origin: '*',
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], 
});

const dbConfig = {
  connectionString: 'postgresql://avis_db_9u6d_user:nikF83O9wiXY0Dz41UG7bQUhLDrssgCb@dpg-d34o8uh5pdvs73b4sd20-a.oregon-postgres.render.com/avis_db_9u6d',
  ssl: {
    rejectUnauthorized: false
  }
};

const pool = new Pool(dbConfig);

pool.connect((err, client, release) => {
  if (err) {
    console.error('Error acquiring client', err.stack);
  } else {
    console.log('Connected to PostgreSQL database');
    release();
  }
});

fastify.decorate('db', pool);

fastify.register(require('./routes'));

fastify.get('*', async (request, reply) => {
  reply.send({ message: 'Server is running' });
});

const start = async () => {
  try {
    await fastify.listen({ port: 5000, host: "0.0.0.0" });
    fastify.log.info(`Server listening on ${fastify.server.address().port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  } 
};

start();