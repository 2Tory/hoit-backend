// ** Nest Imports
import { ForbiddenException, Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import ProjectRepository from "../repository/project.repository";
import ProjectStackRepository from "../repository/project-stack.repository";
import ProjectPartRepository from "../repository/project-part.repository";
import CompetencyRepository from "../repository/competency.repository";
import ProjectMemberRepository from "../repository/project-member.repository";
import ProjectTagRepository from "../repository/project-tag.repository";

// ** Utils Imports

// ** Dto Imports
import { NotFoundException, ProjectMemberRole, ProjectMemberSpot, RequestProjectSaveDto, RequestProjectUpdateDto, SupportRole, User } from "common-nestjs";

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

    /**
    * 프로젝트 정보 조회
    */
    public async findOneProject(user: User, projectId: number) {
    const project = await this.projectRepository.findOne({
        where: {
        projectId,
        userId: +user.userId as any,
        isDeleted: false,
        },
        relations: [
        "projectStacks",
        "projectTags",
        "parts",
        "parts.engineerSupports",
        "competencys",
        "projectMembers.userId",
        "projectMembers.partId"
        ],
    });

    if (!project) throw new NotFoundException("프로젝트가 존재하지 않습니다.");

    const partStatus = project.parts.map(part => ({
        partId: part.partId,
        recruitment: part.personnel,
        support: part.engineerSupports.filter(es => es.support === SupportRole.SUPPORT).length,
        confirmed: part.engineerSupports.filter(es => es.support === SupportRole.CONFIRM).length,
    }));

    const members = project.projectMembers.map(member => ({
        name: member.userId.name,
        part: member.partId.part,
        role: member.role,
        spot: member.spot,
    }));

    const leader = members.find(m => m.role === ProjectMemberRole.LEADER);

    return {
        projectId: project.projectId,
        title: project.title,
        detail: project.detail,
        form: project.form,
        leaderName: leader?.name ?? null,
        stacks: project.projectStacks.map(s => s.stack),
        tags: project.projectTags.map(t => t.tag),
        competency: project.competencys.map(c => c.competency),
        members,
        partStatus,
        recruitmentPeriod: project.recruitmentPeriod,
        education: project.education,
        personalHistory: project.personalHistory,
        location: project.location,
    };
    }

    /**
    * 프로젝트 수정
    */
    public async updateProject(user: User, dto: RequestProjectUpdateDto) {
    const project = await this.projectRepository.findOne({
        where: {
        projectId: dto.projectId,
        isDeleted: false,
        },
        relations: ["userId"],
    });

    if (!project) throw new NotFoundException("프로젝트가 존재하지 않습니다.");
    if (+project.userId.userId !== +user.userId) throw new ForbiddenException("프로젝트를 수정할 권한이 없습니다.");

    project.detail = dto.detail;
    project.form = dto.form;
    await this.projectRepository.save(project);

    await this.projectStackRepository.delete({ projectId: { projectId: dto.projectId } });
    const stacks = dto.stack.map(stack =>
        this.projectStackRepository.create({ stack, projectId: project })
    );
    await this.projectStackRepository.save(stacks);

    await this.projectPartRepository.delete({ projectId: { projectId: dto.projectId } });
    const parts = dto.part.map((part, i) =>
        this.projectPartRepository.create({
        part,
        personnel: dto.personnel[i],
        projectId: project,
        })
    );
    await this.projectPartRepository.save(parts);

    return {
        projectId: project.projectId,
        detail: project.detail,
        form: project.form,
        stack: dto.stack,
        part: dto.part,
        personnel: dto.personnel,
    };
    }

    /**
    * 프로젝트 삭제
    */
    public async softDeleteProject(user: User, projectId: number) {
    
        const project = await this.projectRepository.findOne({
        where: { 
            projectId: projectId, 
            isDeleted: false 
        },
        relations: ["userId"],
        });

        if (!project) throw new NotFoundException("프로젝트가 존재하지 않습니다.");

        if (+project.userId.userId !== +user.userId) {
            throw new ForbiddenException("프로젝트를 삭제할 권한이 없습니다.");
        }

        await this.projectRepository.softDelete(projectId);
        await this.projectRepository.update(projectId, { isDeleted: true });
    }
}