const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

const REQUIRED_ENV = ['JWT_SECRET', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'DB_HOST'];

function validateEnv() {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[ERROR] Variables de entorno faltantes: ${missing.join(', ')}`);
    process.exit(1);
  }
}

async function startServer() {
  validateEnv();

  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await sequelize.sync({ force: false });
    console.log('Database models synchronized.');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

startServer();