import { BaseTimeEntity } from "common-nestjs";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import User from "../../user/domain/user.entity";
import { ThemeType } from "../enum/theme-type.enum";
import { FontSizeType } from "../enum/font-size-type.enum";
import { LanguageType } from "../enum/language-type.enum";
import { QuestionType } from "../enum/question-type.enum";
import { ExitReasonType } from "../enum/exit-reason-type.enum";

@Entity({ name: 'TB_SETTING' })
export default class Setting extends BaseTimeEntity {
    
  @PrimaryGeneratedColumn({ type: 'int', name: 'setting_id', comment: 'TB_SETTING PK' })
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
    enum: QuestionType,
    name: 'question',
    nullable: true,
    comment: '자주 묻는 질문(프로젝트 등록, 엔지니어 검색, 원치 않는 메시지, 주소 변경 등)',
  })
  question: QuestionType;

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
  chat: boolean

  @Column({
    type: 'boolean',
    default: true,
    name: 'request_sent',
    nullable: false,
    comment: '보낸 요청 알림 여부',
  })
  requestSent: boolean

  @Column({
    type: 'boolean',
    default: true,
    name: 'request_received',
    nullable: false,
    comment: '받은 요청 알림 여부',
  })
  requestReceived: boolean

  @Column({
    type: 'boolean',
    default: true,
    name: 'recommended_project',
    nullable: false,
    comment: '추천 프로젝트 알림 여부',
  })
  recommendedProject: boolean

  @ManyToOne(() => User, user => user.setting, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  userId: User;
}