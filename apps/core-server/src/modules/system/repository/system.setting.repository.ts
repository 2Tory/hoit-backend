// ** Typeorm Imports
import { Equal, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Setting from "../domain/system.setting.entity";
import User from "../../user/domain/user.entity";

@CustomRepository(Setting)
export default class SettingRepository extends Repository<Setting>{

  public async findOneByUserId(user: User): Promise<Setting> {
    return await this.findOne({where: {userId: Equal(user.userId)}})
  }
}