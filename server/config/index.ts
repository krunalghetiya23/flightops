export const config = {
  port: parseInt(process.env['PORT'] || '4001', 10),
  jwtAccessSecret: process.env['JWT_ACCESS_SECRET'] || 'dev-access-secret',
  jwtRefreshSecret: process.env['JWT_REFRESH_SECRET'] || 'dev-refresh-secret',
  jwtAccessExpiresIn: process.env['JWT_ACCESS_EXPIRES_IN'] || '15m',
  jwtRefreshExpiresIn: process.env['JWT_REFRESH_EXPIRES_IN'] || '7d',
  databaseUrl: process.env['DATABASE_URL'] || './data/app.db',
  frontendUrl: process.env['FRONTEND_URL'] || 'http://localhost:5173',
};
