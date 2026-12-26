import { defineConfig } from '@playwright/test';
import { config } from 'dotenv';
config({path:'.env.test',quiet:true});
if(!process.env.TEST_DATABASE_URL || !new URL(process.env.TEST_DATABASE_URL).pathname.endsWith('_test')) throw new Error('Set TEST_DATABASE_URL to a disposable PostgreSQL database ending in _test.');
process.env.DATABASE_URL=process.env.TEST_DATABASE_URL;
process.env.RATE_LIMIT_SECRET='playwright-test-rate-limit-secret-only';
const port=3100;
export default defineConfig({
  testDir:'./tests',
  workers:1,
  timeout:50000,
  expect:{timeout:6000},
  use:{ baseURL:'http://localhost:'+port, launchOptions:{channel:process.env.PLAYWRIGHT_CHANNEL||undefined} },
  webServer:{
    command:'npm run db:migrate && npm run db:seed && npm start -- --port '+port,
    url:'http://localhost:'+port+'/api/health',
    env:{DATABASE_URL:process.env.TEST_DATABASE_URL,SITE_URL:'http://localhost:'+port,RATE_LIMIT_SECRET:process.env.RATE_LIMIT_SECRET},
    timeout:90000,
  },
});
