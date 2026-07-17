import {
  Controller, Get, Post, Put, Delete, Body, Param, Query,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UserService } from '../services/user.service';
import { CreateUserProfileDto, UpdateUserProfileDto } from '../dto/user.dto';

@ApiTags('Users')
@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: 'Get all user profiles' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAll(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.userService.getAllProfiles(+page, +limit);
  }

  @Get('instructors')
  @ApiOperation({ summary: 'Get all instructors' })
  async getInstructors(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.userService.getInstructors(+page, +limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user profile by ID' })
  @ApiResponse({ status: 200, description: 'Profile found' })
  @ApiResponse({ status: 404, description: 'Profile not found' })
  async getById(@Param('id') id: string) {
    return this.userService.getProfile(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create user profile (internal)' })
  async create(@Body() dto: CreateUserProfileDto) {
    return this.userService.createProfile(dto);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user profile' })
  async update(@Param('id') id: string, @Body() dto: UpdateUserProfileDto) {
    return this.userService.updateProfile(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user profile' })
  async delete(@Param('id') id: string) {
    return this.userService.deleteProfile(id);
  }
}
