import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CertificateService } from '../services/certificate.service';
import { IssueCertificateDto, CertificateResponseDto } from '../dto/certificate.dto';

@ApiTags('Certificates')
@Controller()
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @Post()
  @ApiOperation({ summary: 'Issue a new certificate' })
  @ApiResponse({ status: 201, description: 'Certificate issued', type: CertificateResponseDto })
  @ApiResponse({ status: 400, description: 'Certificate already issued' })
  async issueCertificate(@Body() dto: IssueCertificateDto) {
    return this.certificateService.issueCertificate(dto);
  }

  @Get('verify/:certificateNumber')
  @ApiOperation({ summary: 'Verify a certificate by certificate number' })
  @ApiResponse({ status: 200, description: 'Certificate verification result' })
  async verifyCertificate(@Param('certificateNumber') certificateNumber: string) {
    return this.certificateService.verifyCertificate(certificateNumber);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get certificate by ID' })
  @ApiResponse({ status: 200, description: 'Certificate details', type: CertificateResponseDto })
  @ApiResponse({ status: 404, description: 'Certificate not found' })
  async getCertificateById(@Param('id') id: string) {
    return this.certificateService.getCertificateById(id);
  }

  @Get('user/:learnerId')
  @ApiOperation({ summary: 'Get all certificates for a user' })
  @ApiResponse({ status: 200, description: 'User certificates list' })
  async getUserCertificates(@Param('learnerId') learnerId: string) {
    return this.certificateService.getUserCertificates(learnerId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a certificate (admin only)' })
  @ApiResponse({ status: 200, description: 'Certificate revoked' })
  async revokeCertificate(@Param('id') id: string) {
    return this.certificateService.revokeCertificate(id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all certificates (admin)' })
  @ApiResponse({ status: 200, description: 'All certificates list' })
  async getAllCertificates(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.certificateService.getAllCertificates(page || 1, limit || 20);
  }
}
