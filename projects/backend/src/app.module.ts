import { Module } from '@nestjs/common';
import { AppController } from './controllers/app.controller';
import { OracleService } from './services/oracle.service';

@Module({
  controllers: [
    AppController
  ],
  providers: [
    {
      provide: OracleService,
      useFactory: async () => {
        const conn = new OracleService();
        await conn.init();
        return conn;
      }
    }
  ]
})
export class AppModule { }
