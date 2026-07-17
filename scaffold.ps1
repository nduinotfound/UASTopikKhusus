$basePath = "e:\AULIARANDU_RPL3C_SEMS6\Topik Khusus\TB_UAS TOPIK KHUSUS_AULIA RANDU ARINI_2311081007"
$servicesPath = "$basePath\services"

$backends = @(
    @{ name="payment-service"; port=4006 },
    @{ name="certificate-service"; port=4007 },
    @{ name="notification-service"; port=4008 },
    @{ name="analytics-service"; port=4009 }
)

foreach ($svc in $backends) {
    $dir = "$servicesPath\$($svc.name)"
    $srcDir = "$dir\src"
    New-Item -Path $srcDir -ItemType Directory -Force | Out-Null
    
    $dockerfile = @"
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
EXPOSE $($svc.port)
CMD ["node", "dist/main"]
"@
    Set-Content -Path "$dir\Dockerfile" -Value $dockerfile

    $packageJson = @"
{
  "name": "@smartlearn/$($svc.name)",
  "version": "1.0.0",
  "scripts": {
    "build": "nest build",
    "start": "nest start",
    "start:prod": "node dist/main"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@types/node": "^20.3.1",
    "typescript": "^5.1.3"
  }
}
"@
    Set-Content -Path "$dir\package.json" -Value $packageJson

    $tsconfig = @"
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "es2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": false,
    "noImplicitAny": false,
    "strictBindCallApply": false,
    "forceConsistentCasingInFileNames": false,
    "noFallthroughCasesInSwitch": false
  }
}
"@
    Set-Content -Path "$dir\tsconfig.json" -Value $tsconfig

    $nestCli = @"
{
  "`$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src"
}
"@
    Set-Content -Path "$dir\nest-cli.json" -Value $nestCli

    $appModule = @"
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  controllers: [],
  providers: [],
})
export class AppModule {}
"@
    Set-Content -Path "$srcDir\app.module.ts" -Value $appModule

    $mainTs = @"
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT || $($svc.port));
  console.log('Service is running on port: $($svc.port)');
}
bootstrap();
"@
    Set-Content -Path "$srcDir\main.ts" -Value $mainTs
}

$frontendDir = "$basePath\frontend"
$frontendSrcDir = "$frontendDir\src\app"
New-Item -Path $frontendSrcDir -ItemType Directory -Force | Out-Null

$frontendDockerfile = @"
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["npm", "start"]
"@
Set-Content -Path "$frontendDir\Dockerfile" -Value $frontendDockerfile

$frontendPackage = @"
{
  "name": "smartlearn-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.3",
    "react": "^18",
    "react-dom": "^18"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "typescript": "^5"
  }
}
"@
Set-Content -Path "$frontendDir\package.json" -Value $frontendPackage

$nextConfig = @"
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};
module.exports = nextConfig;
"@
Set-Content -Path "$frontendDir\next.config.js" -Value $nextConfig

$tsconfigFrontend = @"
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
"@
Set-Content -Path "$frontendDir\tsconfig.json" -Value $tsconfigFrontend

$layoutTsx = @"
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
"@
Set-Content -Path "$frontendSrcDir\layout.tsx" -Value $layoutTsx

$pageTsx = @"
export default function Home() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Welcome to SmartLearn</h1>
      <p>The microservices frontend is running!</p>
    </main>
  )
}
"@
Set-Content -Path "$frontendSrcDir\page.tsx" -Value $pageTsx

New-Item -Path "$frontendDir\public" -ItemType Directory -Force | Out-Null
Write-Output "Scaffold completed successfully."
