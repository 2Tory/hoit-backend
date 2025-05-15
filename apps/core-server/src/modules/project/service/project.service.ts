// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import ProjectRepository from "../repository/project.repository";
import ProjectStackRepository from "../repository/project-stack.repository";
import ProjectPartRepository from "../repository/project-part.repository";
import CompetencyRepository from "../repository/competency.repository";
import ProjectMemberRepository from "../repository/project-member.repository";
import ProjectTagRepository from "../repository/project-tag.repository";

// ** Utils Imports

// ** Dto Imports
import { ProjectMemberRole, ProjectMemberSpot, RequestProjectSaveDto, User } from "common-nestjs";

@Injectable()
export default class ProjectService {
    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly projectMemeberRepository: ProjectMemberRepository,
        private readonly projectStackRepository: ProjectStackRepository,
        private readonly projectPartRepository: ProjectPartRepository,
        private readonly projectCompetencyRepository: CompetencyRepository,
        private readonly projectTagRepository: ProjectTagRepository
    ){}

    private logger = new Logger(ProjectService.name);

    /**
    * 프로젝트 저장
    */
    public async saveProject(user: User, dto: RequestProjectSaveDto) {
    const project = this.projectRepository.create({
        projectUid: crypto.randomUUID(),
        title: dto.title,
        detail: dto.detail,
        form: dto.form,
        recruitmentPeriod: dto.recruitmentPeriod,
        progressPeriod: dto.progressPeriod,
        education: dto.education,
        personalHistory: dto.personalHistory,
        location: dto.location,
        userId: { userId: +user.userId }
    });

    const savedProject = await this.projectRepository.save(project);

    const stacks = dto.stack.map(stack =>
        this.projectStackRepository.create({ stack, projectId: savedProject }),
    );
    await this.projectStackRepository.save(stacks);

    const parts = dto.part.map((part, i) =>
        this.projectPartRepository.create({
        part,
        personnel: dto.personnel[i],
        projectId: savedProject,
        }),
    );
    await this.projectPartRepository.save(parts);

    const tags = dto.tag.map(tag =>
        this.projectTagRepository.create({ tag, projectId: savedProject }),
    );
    await this.projectTagRepository.save(tags);

    const competencies = dto.competency.map(competency =>
        this.projectCompetencyRepository.create({ competency, projectId: savedProject }),
    );
    await this.projectCompetencyRepository.save(competencies);

    const createrMember = this.projectMemeberRepository.create({
        projectMemberUid: crypto.randomUUID(),
        userId: { userId: +user.userId },
        projectId: savedProject,
        partId: { partId: parts[0].partId },
        spot: ProjectMemberSpot.MAKER,
        role: ProjectMemberRole.CREATER,
    });
    await this.projectMemeberRepository.save(createrMember);
        
    return savedProject;
    }
}