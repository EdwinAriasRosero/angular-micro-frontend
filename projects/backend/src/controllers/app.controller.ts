import { Controller, Get } from '@nestjs/common';
import { OracleService } from '../services/oracle.service';
import { Employee } from '@dtos';

@Controller('employees')
export class AppController {

  constructor(private oracleService: OracleService) { }

  @Get()
  get() {
    return this.oracleService.query<Employee[]>('SELECT * FROM employees');
  }
}
