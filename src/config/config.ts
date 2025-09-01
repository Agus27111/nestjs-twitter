import { Algorithm } from 'jsonwebtoken';

export type AppConfig = {
    env: string;
    port: number;
};

export type DatabaseConfig = {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    synchronize: boolean;
};

export type JWTConfig = {
    secret: string;
    expires: string;
    algorithm: Algorithm;
    audience: string;
    issuer: string;
};

export type Config = {
    app: AppConfig;
    database: DatabaseConfig;
    jwt: JWTConfig;
};

export default (): Config => {
    const nodeEnv = process.env.NODE_ENV || 'development';
    return {
    app: {
        env: nodeEnv,
        port: parseInt(process.env.PORT ?? '3000'),
    },
    database: {
        host: process.env.DATABASE_HOST || 'twitter-be-postgres', //sesuaikan dengan nama service di docker-compose.yml
        port: parseInt(process.env.DATABASE_PORT ?? '5432'),
        username: process.env.DATABASE_USERNAME || 'twitter-be',
        password: process.env.DATABASE_PASSWORD || 'twitter-be',
        database: process.env.DATABASE_NAME || 'twitter-be', //sesuaikan dengan nama database di docker-compose.yml
        synchronize: nodeEnv === 'development',
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'secretKey123',
        expires: process.env.JWT_EXPIRES || '1d',
        algorithm: (process.env.JWT_ALGORITHM ?? 'HS256') as Algorithm,
        audience: process.env.JWT_AUDIENCE || 'twitter-be',
        issuer: process.env.JWT_ISSUER || 'twitter-be',
    },
};
}