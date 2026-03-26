import { ModuleMetadata } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import appConfig from "../config/app.config";
import authConfig from "../api/auth/config/auth.config";
import databaseConfig from "../database/config/database.config";
import cloudflareConfig from "../cloudflare/config/cloudflare.config";
import redisConfig from "../redis/config/redis.config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TypeOrmConfigService } from "src/database/typeorm-config.service";
import { DataSource, DataSourceOptions } from 'typeorm';
import { AllConfigType } from "src/config/config.type";
import { AcceptLanguageResolver, HeaderResolver, I18nModule, QueryResolver } from "nestjs-i18n";
import { Environment } from "src/constants/app.constant";
import path, { join } from "path";
import { LoggerModule } from 'nestjs-pino';
import loggerFactory from "./logger-factory";
import { ApiModule } from "src/api/api.module";
import { ScheduleModule } from '@nestjs/schedule';
import { CronModule } from "src/cron/cron.module";

function generateModulesSet() {
  const imports: ModuleMetadata['imports'] = [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, authConfig, databaseConfig, cloudflareConfig, redisConfig],
      envFilePath: ['.env'],
    }),
    ScheduleModule.forRoot(),
  ];
  let customModules: ModuleMetadata['imports'] = [];

  const dbModule = TypeOrmModule.forRootAsync({
    useClass: TypeOrmConfigService,
    dataSourceFactory: async (options: DataSourceOptions) => {
      if (!options) {
        throw new Error('Invalid options passed');
      }

      return new DataSource(options).initialize();
    },
  });

  const i18nModule = I18nModule.forRootAsync({
    resolvers: [
      { use: QueryResolver, options: ['lang'] },
      AcceptLanguageResolver,
      new HeaderResolver(['x-lang']),
    ],
    useFactory: (configService: ConfigService<AllConfigType>) => {
      const env = configService.get('app.nodeEnv', { infer: true });
      const isLocal = env === Environment.LOCAL;
      const isDevelopment = env === Environment.DEVELOPMENT;
      return {
        fallbackLanguage: configService.getOrThrow('app.fallbackLanguage', {
          infer: true,
        }),
        loaderOptions: {
          path: join(process.cwd(), 'src/i18n/'),
          watch: isLocal,
        },
        typesOutputPath: join(
          process.cwd(),
          'src/generated/i18n.generated.ts',
        ),
        logging: isLocal || isDevelopment, // log info on missing keys
      };
    },
    inject: [ConfigService],
  });

  const loggerModule = LoggerModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: loggerFactory,
  });

  const modulesSet = process.env.MODULES_SET || 'monolith';

  switch (modulesSet) {
    case 'monolith':
      customModules = [
        ApiModule,
        dbModule,
        i18nModule,
        loggerModule,
        CronModule,
      ];
      break;
    case 'api':
      customModules = [
        ApiModule,
        dbModule,
        i18nModule,
        loggerModule,
        CronModule,
      ];
      break;
    case 'background':
      customModules = [
        dbModule,
        i18nModule,
        loggerModule,
      ];
      break;
    default:
      console.error(`Unsupported modules set: ${modulesSet}`);
      break;
  }

  return imports.concat(customModules);
}

export default generateModulesSet;