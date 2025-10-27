import { Controller, Get, Post, Put, Delete, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { GetStudentsDto } from './dto/get-students.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { UpdateStudentStatusDto } from './dto/update-student-status.dto';
import { GetAdminStocksDto } from './dto/get-admin-stocks.dto';
import { CreateStockDto } from './dto/create-stock.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/admin/students')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  async getStudents(@Query() query: GetStudentsDto) {
    return this.adminService.getStudents(query);
  }

  @Get('statistics')
  async getStudentStatistics() {
    return this.adminService.getStudentStatistics();
  }

  @Get(':id')
  async getStudentById(@Param('id') id: string) {
    return this.adminService.getStudentById(id);
  }

  @Post()
  async createStudent(@Body() createStudentDto: CreateStudentDto) {
    return this.adminService.createStudent(createStudentDto);
  }

  @Put(':id')
  async updateStudent(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.adminService.updateStudent(id, updateStudentDto);
  }

  @Delete(':id')
  async deleteStudent(@Param('id') id: string) {
    return this.adminService.deleteStudent(id);
  }

  @Patch(':id/status')
  async updateStudentStatus(@Param('id') id: string, @Body() updateStatusDto: UpdateStudentStatusDto) {
    return this.adminService.updateStudentStatus(id, updateStatusDto);
  }
}

@Controller('api/admin/stocks')
@UseGuards(JwtAuthGuard)
export class AdminStockController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  async getStocks(@Query() query: GetAdminStocksDto) {
    return this.adminService.getStocks(query);
  }

  @Get('statistics')
  async getStockStatistics() {
    return this.adminService.getStockStatistics();
  }

  @Get(':id')
  async getStockById(@Param('id') id: string) {
    return this.adminService.getStockById(id);
  }

  @Post()
  async createStock(@Body() createStockDto: CreateStockDto) {
    return this.adminService.createStock(createStockDto);
  }

  @Put(':id')
  async updateStock(@Param('id') id: string, @Body() updateStockDto: UpdateStockDto) {
    return this.adminService.updateStock(id, updateStockDto);
  }

  @Delete(':id')
  async deleteStock(@Param('id') id: string) {
    return this.adminService.deleteStock(id);
  }
}
