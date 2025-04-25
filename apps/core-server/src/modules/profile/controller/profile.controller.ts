// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import ProfileService from "../service/profile.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/profile', version: '1'})
export default class ProfileController {
    constructor(private readonly profileService: ProfileService){}
}