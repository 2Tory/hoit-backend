import {
  BaseTimeEntity,
  ExitReasonType,
  FontSizeType,
  LanguageType,
  ThemeType,
} from 'common-nestjs';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import User from '../../user/domain/user.entity';

@Entity({ name: 'TB_SETTING' })
export default class Setting extends BaseTimeEntity {
  constructor(partial?: Partial<Setting>) {
    super();
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn({
    type: 'int',
    name: 'setting_id',
    comment: 'TB_SETTING PK',
  })
  settingId: number;

  @Column({
    type: 'enum',
    enum: ThemeType,
    name: 'theme',
    nullable: false,
    comment: '테마(기기맞춤, 다크 모드, 라이트 모드)',
  })
  theme: ThemeType;

  @Column({
    type: 'enum',
    enum: FontSizeType,
    name: 'font_size',
    nullable: false,
    comment: '글자크기(보통, 크게, 더 크게)',
  })
  fontSize: FontSizeType;

  @Column({
    type: 'enum',
    enum: LanguageType,
    name: 'language',
    nullable: false,
    comment: '언어(한국어, 영어)',
  })
  language: LanguageType;

  @Column({
    type: 'enum',
    enum: ExitReasonType,
    name: 'exit_reason',
    nullable: true,
    comment: '회원 탈퇴 사유',
  })
  exitReason: ExitReasonType;

  @Column({
    type: 'boolean',
    default: true,
    name: 'chat',
    nullable: false,
    comment: '채팅 알림 여부',
  })
  chat: boolean;

  @Column({
    type: 'boolean',
    default: true,
    name: 'request_sent',
    nullable: false,
    comment: '보낸 요청 알림 여부',
  })
  requestSent: boolean;

  @Column({
    type: 'boolean',
    default: true,
    name: 'request_received',
    nullable: false,
    comment: '받은 요청 알림 여부',
  })
  requestReceived: boolean;

  @Column({
    type: 'boolean',
    default: true,
    name: 'recommended_project',
    nullable: false,
    comment: '추천 프로젝트 알림 여부',
  })
  recommendedProject: boolean;

  @DeleteDateColumn({ name: 'deleted_date', nullable: true })
  deletedDate: Date;

  @Column({
    type: 'tinyint',
    default: 0,
    name: 'is_deleted',
    nullable: false,
    comment: '삭제 여부',
  })
  isDeleted: boolean;

  @ManyToOne(() => User, (user) => user.setting, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: Relation<User>;
}
