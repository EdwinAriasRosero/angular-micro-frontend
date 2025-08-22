import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Employee } from '@dtos';
import { MatTableModule } from '@angular/material/table';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatTableModule, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  employees = httpResource<Employee[]>(() => '/api/employees', {
    defaultValue: [],
  });
  displayedColumns = ['ID', 'NAME', 'HIRED_ON', 'SALARY'];
}
