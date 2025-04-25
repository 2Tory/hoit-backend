// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import TagRepository from "../repository/tag.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class TagService {
    constructor(private readonly tagRepository: TagRepository){}

    private logger = new Logger(TagService.name);
}