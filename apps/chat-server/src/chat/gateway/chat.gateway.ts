import { ClientProxy } from '@nestjs/microservices';
import { Inject, Logger, UseGuards } from '@nestjs/common';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { RequestChatSendMessageDto } from 'common-nestjs';
import { Server, Socket } from 'socket.io';
import { WsJwtGuard } from '../passport/ws-jwt.guard';

@UseGuards(WsJwtGuard)
@WebSocketGateway(8680, {
  cors: {
    origin: [
      'http://localhost:3002',
      'https://localhost:3002',
      'https://mars-crew.shop',
      'https://api.mars-crew.shop',
    ],
    credentials: true,
  },
  transports: ['websocket'], 
  pingTimeout: 10000, 
  pingInterval: 25000,
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    @Inject('GATEWAY_SERVICE')
    private readonly gatewayServiceClient: ClientProxy,
  ) {}

  @WebSocketServer() server: Server;
  private logger = new Logger(ChatGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`클라이언트 연결됨: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`클라이언트 연결 해제됨: ${client.id}`);
    try {
      client.disconnect(true);
    } catch (e) {
      this.logger.warn(`소켓 닫기 실패 (${client.id}): ${e.message}`);
    }
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId } = data;
    try {
      await this.gatewayServiceClient
        .send('chat.room.join', {
          roomId,
          user: client.data.user,
        })
        .toPromise();

      client.join(roomId);
      client.emit('joinRoomResponse', { success: true, roomId });
      this.logger.log(`클라이언트 ${client.id}가 방 ${roomId}에 참여함`);
    } catch (error) {
      this.logger.error(`채팅방 참여 실패: ${error.message}`);
      client.emit('joinRoomResponse', { success: false, error: error });
    }
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId } = data;
    client.leave(roomId);
    this.logger.log(`클라이언트 ${client.id}가 방 ${roomId}에서 나감`);
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody() data: { roomId: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, message } = data;
    const dto = new RequestChatSendMessageDto({
      chatRoomId: Number(roomId),
      message: message,
    });
    try {
      // 메세지 저장 요청
      const socketsInRoom = this.server.sockets.adapter.rooms.get(roomId);
      const userIds = [...socketsInRoom]
        .map(
          (socketId) =>
            this.server.sockets.sockets.get(socketId)?.data?.user?.userId,
        )
        .filter((userId): userId is number => !!userId);

      const save = await this.gatewayServiceClient
        .send('chat.message.save', { user: client.data.user, dto, userIds })
        .toPromise();
      this.server.to(roomId).emit('message', {
        id: client.id,
        userId: client.data.user.userId,
        name: save.name,
        message,
        timestamp: new Date().toISOString(),
      });

      client.emit('sendMessageResponse', { success: true, data: save });

      this.logger.log(`메시지 전송됨: 방 ${roomId}, 클라이언트 ${client.id}`);
    } catch (error) {
      client.emit('sendMessageResponse', { success: false, error: error });
      this.logger.error(`메세지 전송 실패: ${error.message}`);
    }
  }
}

