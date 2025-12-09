// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

// ** Custom Module Imports

// ** Utils Imports

// ** Dto Imports

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
  }

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);
    private readonly transporter: nodemailer.Transporter;
  
    constructor() {
      this.transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    }
  
    public async sendVerifyToken(email: string, verifyToken: string): Promise<void> {
        const mailOptions: EmailOptions = {
          to: email,
          subject: '[Hoit] 이메일 인증코드',
          html: `<div style="font-size:16px;">인증번호: <strong>${verifyToken}</strong></div>`
        };
    
        await this.transporter.sendMail({
          from: process.env.EMAIL_USER,
          ...mailOptions,
        });
    
        this.logger.log(`이메일 인증코드 발송 완료 → ${email}`);
      }
}