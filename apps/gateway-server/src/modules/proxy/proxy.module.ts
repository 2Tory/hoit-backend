import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USER_SERVICE',
        transport: Transport.TCP,
        options: { host: 'localhost', port: 8180 },
      },
      {
        name: 'TASK_SERVICE',
        transport: Transport.TCP,
        options: { host: 'localhost', port: 8280 },
      },
      {
        name: 'LOG_SERVICE',
        transport: Transport.TCP,
        options: { host: 'localhost', port: 8380 },
      },
      {
        name: 'PUSH_SERVICE',
        transport: Transport.TCP,
        options: { host: 'localhost', port: 8480 },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class ClientProxyModule {}
