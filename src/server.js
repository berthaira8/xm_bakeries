const app = require('./app');
const { testConnection } = require('./config/database');

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    await testConnection();

    app.listen(port, () => {
      console.log(`XM Bakeries backend is running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
