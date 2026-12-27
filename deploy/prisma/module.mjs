import { appRoot } from '@prisma/composer';
import website from './service.mjs';

export default appRoot('usa-home-services-connect', ({ provision }) => ({
  web: provision(website),
}));
