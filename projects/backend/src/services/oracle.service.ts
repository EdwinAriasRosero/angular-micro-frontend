import oracledb from 'oracledb';
import { CONFIG } from '../config';
import { Injectable } from '@nestjs/common';
import { Employee } from '@dtos';

@Injectable()
export class OracleService {
  oracleConn?: oracledb.Connection;

  // async init() {
  //   this.oracleConn = await oracledb.getConnection({
  //     user: CONFIG.ORACLE_USER,
  //     password: CONFIG.ORACLE_PASSWORD,
  //     connectionString: CONFIG.ORACLE_CONNECTION_STRING,
  //   });
  // }

  // async query<T>(query: string) {
  //   const result = await this.oracleConn?.execute<T>(query);
  //   return result?.rows;
  // }

  async init() {}

  async query<T>(query: string) {
    const employees: Employee[] = [
      {
        ID: 1,
        NAME: 'Alice Smith',
        HIRED_ON: new Date('2020-01-15'),
        SALARY: 50000,
      },
      {
        ID: 2,
        NAME: 'Bob Johnson',
        HIRED_ON: new Date('2019-03-22'),
        SALARY: 52000,
      },
      {
        ID: 3,
        NAME: 'Charlie Lee',
        HIRED_ON: new Date('2018-07-10'),
        SALARY: 54000,
      },
      {
        ID: 4,
        NAME: 'Diana King',
        HIRED_ON: new Date('2021-11-05'),
        SALARY: 51000,
      },
      {
        ID: 5,
        NAME: 'Ethan Brown',
        HIRED_ON: new Date('2017-09-30'),
        SALARY: 56000,
      },
      {
        ID: 6,
        NAME: 'Fiona White',
        HIRED_ON: new Date('2022-02-18'),
        SALARY: 48000,
      },
      {
        ID: 7,
        NAME: 'George Black',
        HIRED_ON: new Date('2016-05-25'),
        SALARY: 60000,
      },
      {
        ID: 8,
        NAME: 'Hannah Green',
        HIRED_ON: new Date('2023-04-12'),
        SALARY: 47000,
      },
      {
        ID: 9,
        NAME: 'Ian Gray',
        HIRED_ON: new Date('2015-12-01'),
        SALARY: 62000,
      },
      {
        ID: 10,
        NAME: 'Julia Blue',
        HIRED_ON: new Date('2020-08-19'),
        SALARY: 53000,
      },
    ];

    return employees;
  }
}
