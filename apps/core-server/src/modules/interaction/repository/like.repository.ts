// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Like from "../domain/like.entity";

@CustomRepository(Like)
export default class LikeRepository extends Repository<Like>{}