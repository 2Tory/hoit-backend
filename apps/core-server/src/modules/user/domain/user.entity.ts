import { Column, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { BaseTimeEntity } from 'common-nestjs';
import { comparePassword } from 'common-nestjs';
import { BadRequestException } from 'common-nestjs';
import Project from '../../project/domain/project.entity';
import Profile from '../../profile/domain/profile.entity';
import Portfolio from '../../portfolio/domain/portfolio.entity';
import ProjectMember from '../../project/domain/project-member.entity';
import EngineerProposal from '../../engineer/domain/engineer-proposal.entity';
import EngineerSupport from '../../engineer/domain/engineer-support.entity';
import ChatRoomMember from '../../chat/domain/chat-room.member.entity';
import ChatMessage from '../../chat/domain/chat-message.entity';
import Notification from '../../system/domain/system.notification.entity';
import Setting from '../../system/domain/system.setting.entity';
import Share from '../../interaction/domain/share.entity';
import Like from '../../interaction/domain/like.entity';
import Block from '../../interaction/domain/block.entity';
import Report from '../../interaction/domain/report.entity';

@Entity({ name: 'TB_USER' })
@Unique(['email'])
export default class User extends BaseTimeEntity {
  constructor(email: string, password: string, passwordSalts: string) {
    super();
    this.email = email;
    this.password = password;
    this.passwordSalts = passwordSalts;
  }

  @PrimaryGeneratedColumn({ type: 'int', name: 'user_id' })
  userId: number;

  @Column({
    type: 'varchar',
    length: 50,
    comment: '이메일',
    nullable: false,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 150,
    comment: '비밀번호',
    nullable: true,
  })
  password: string;

  @Column({
    type: 'varchar',
    length: 255,
    comment: '비밀번호 솔트',
    name: 'password_salts',
    nullable: false,
  })
  passwordSalts: string;

  @OneToMany(() => Project, project => project.userId)
  projectId: Project[];

  @OneToMany(() => Portfolio, portfolio => portfolio.userId)
  portfolioId: Portfolio[];

  @OneToMany(() => ProjectMember, projectMember => projectMember.userId)
  projectMembers: ProjectMember[];

  @OneToOne(() => Profile, profile => profile.userId)
  profileId: Profile;

  @OneToMany(() => EngineerSupport, engineerSupport => engineerSupport.userId)
  engineerSupports: EngineerSupport[];

  @OneToMany(() => EngineerProposal, engineerProposal => engineerProposal.userId)
  engineerProposales: EngineerProposal[];

  @OneToMany(() => ChatRoomMember, chatRoomMember => chatRoomMember.userId)
  chatRoomMembers: ChatRoomMember[];

  @OneToMany(() => ChatMessage, chatMessage => chatMessage.userId)
  chatMessages: ChatMessage[];

  @OneToMany(() => Notification, notification => notification.userId)
  notifications: Notification[];

  @OneToMany(() => Setting, setting => setting.userId)
  setting: Setting[];

  @OneToMany(() => Like, like => like.userId)
  likes: Like[];

  @OneToMany(() => Share, share => share.userId)
  shares: Share[];

  @OneToMany(() => Report, report => report.userId)
  reports: Report[];

  @OneToMany(() => Block, block => block.userId)
  blocks: Block[];

  /**
   * 비밀번호 검증
   * @description: 비밀번호를 검증합니다.
   */
  public async validationPassword(password: string): Promise<void> {
    const isValid = await comparePassword(password, this.password);

    if (!isValid) {
      throw new BadRequestException('유저의 비밀번호가 일치하지 않습니다.');
    }
  }
}
