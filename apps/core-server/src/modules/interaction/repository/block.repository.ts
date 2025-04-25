// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Block from "../domain/block.entity";

@CustomRepository(Block)
export default class BlockRepository extends Repository<Block>{}