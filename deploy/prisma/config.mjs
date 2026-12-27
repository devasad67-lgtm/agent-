import { definePrismaConfig } from 'prisma/config';
import { defineConfig } from '@prisma/composer/config';
import { nextjsBuild } from '@prisma/composer/nextjs/control';
import { prismaCloud, prismaState } from '@prisma/composer-prisma-cloud/control';

export default definePrismaConfig({
  deploy: defineConfig({
    entry: './module.mjs',
    extensions: [prismaCloud({ region: 'us-east-1' }), nextjsBuild()],
    state: prismaState(),
  }),
});
