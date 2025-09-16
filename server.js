const fastify = require('fastify')({ logger: true });
const mysql2 = require('mysql2/promise');
const multipart = require('@fastify/multipart');
const cors = require('@fastify/cors');

fastify.register(multipart);
fastify.register(cors, { origin: '*',methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], });
fastify.register(require('./routes'));

const dbConfig = mysql2.createPool({
  host: 'localhost',
  'user': 'root',
  'password': 'Avinash7821879681@',
  'database': 'avis_db'
});

fastify.decorate('db', dbConfig);

fastify.get('*', async (request, reply) => {
  reply.send({ message: 'Server is running' });
});

const start = async () => {
  try {
    await fastify.listen({ port: 5000,host: "0.0.0.0" });
    fastify.log.info(`Server listening on ${fastify.server.address().port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  } 
};

start();