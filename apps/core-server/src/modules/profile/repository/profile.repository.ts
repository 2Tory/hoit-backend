import { Brackets, Equal, In } from 'typeorm';
// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository, RequestPagingDto } from 'common-nestjs';
import User from '../../user/domain/user.entity';

// ** Dto Imports
import Profile from '../domain/profile.entity';

@CustomRepository(Profile)
export default class ProfileRepository extends Repository<Profile> {
  public async findOneByUserId(userId: number): Promise<Profile> {
    return await this.findOne({
      where: { userId: Equal(userId), isDeleted: false },
      relations: [
        'userId',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistories',
        'interested',
      ],
    });
  }

  public async findOneByIndexing(): Promise<Profile[]> {
    return await this.find({
      where: { isDeleted: false },
      relations: [
        'userId',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistories',
        'interested',
      ],
    });
  }

  public async findByIds(ids: number[]): Promise<Profile[]> {
    return await this.find({
      where: { profileId: In(ids), isDeleted: false },
      select: ['profileId', 'profileTitle', 'status'],
      relations: ['userId', 'profileStacks.stack'],
    });
  }

  public async softDeleteWithUpdate(profileId: number): Promise<void> {
    await this.update(
      { profileId: Equal(profileId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }

  public async findAllByKeyword(
    userId: number,
    keyword: string,
    paging: RequestPagingDto,
  ): Promise<Profile[]> {
    const search = await this.createQueryBuilder('profile')
      .leftJoinAndSelect('profile.userId', 'user')
      .leftJoinAndSelect('profile.profileStacks', 'profileStack')
      .leftJoinAndSelect('profileStack.stack', 'stacks')
      .leftJoinAndSelect('profile.profilePositions', 'profilePositions')
      .where('profile.isDeleted = false')
      .andWhere('user.userId != :userId', { userId })
      .andWhere(
        new Brackets((qb) => {
          qb.where('LOWER(stacks.stack) LIKE :keyword', {
            keyword: `%${keyword}%`,
          }).orWhere('LOWER(profilePositions.position) LIKE :keyword', {
            keyword: `%${keyword}%`,
          });
        }),
      )
      .getMany();

    const profileIds = search.map((s) => s.profileId);

    if (profileIds.length === 0) return [];

    return this.find({
      where: {
        profileId: In(search.map((s) => s.profileId)),
        isDeleted: false,
      },
      relations: [
        'userId',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistories',
        'interested',
      ],
      order: { createdDate: 'DESC' },
      skip: paging.offset,
      take: paging.pageSize,
    });
  }

  public async findCompleteByUserId(userId: number): Promise<Profile | null> {
    return await this.createQueryBuilder('p')
      .leftJoinAndSelect('p.userId', 'user')
      .where('p.isDeleted = false')
      .andWhere('p.userId = :userId', { userId })
      .andWhere("p.profileTitle IS NOT NULL AND TRIM(p.profileTitle) <> ''")
      .andWhere("p.detail IS NOT NULL AND TRIM(p.detail) <> ''")
      .orderBy('p.createdDate', 'DESC')
      .take(1)
      .getOne();
  }

  public async findIncompleteByUserId(userId: number): Promise<Profile | null> {
    return await this.createQueryBuilder('p')
      .where('p.isDeleted = false')
      .andWhere('p.userId = :userId', { userId })
      .andWhere(
        `
      (p.profileTitle IS NULL OR TRIM(p.profileTitle) = '')
      OR
      (p.detail IS NULL OR TRIM(p.detail) = '')
    `,
      )
      .orderBy('p.createdDate', 'DESC')
      .take(1)
      .getOne();
  }
}
