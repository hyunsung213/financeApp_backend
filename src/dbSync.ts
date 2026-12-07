import { sequelize } from './config/database';
import './models';

sequelize
  .sync({ alter: false })
  .catch((error) => {
    console.error('[db:sync] Failed to synchronize database models:', error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
