import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { Role } from '../role/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  /**
   * 根据用户名查找用户（含角色，不含密码）
   */
  async findByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { username },
      relations: ['roles'],
    });
  }

  /**
   * 根据用户名查找用户（含密码，用于登录校验）
   */
  async findByUsernameWithPassword(username: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { username },
      select: ['userId', 'username', 'password', 'nickname', 'status'],
      relations: ['roles'],
    });
  }

  /**
   * 根据 ID 查找用户（含角色）
   */
  async findById(userId: number): Promise<User | null> {
    return this.userRepository.findOne({
      where: { userId },
      relations: ['roles', 'roles.menus'],
    });
  }

  /**
   * 分页查询用户列表
   */
  async findPaginated(query: {
    page?: number;
    pageSize?: number;
    name?: string;
    status?: number;
  }) {
    const { page = 1, pageSize = 10, name, status } = query;

    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role');

    if (name) {
      qb.andWhere(
        '(user.username LIKE :name OR user.nickname LIKE :name)',
        { name: `%${name}%` },
      );
    }

    if (status !== undefined) {
      qb.andWhere('user.status = :status', { status });
    }

    qb.orderBy('user.createTime', 'DESC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, current: page, pageSize };
  }

  /**
   * 解析 roleIds 为 Role 实体数组
   * 如果没传 roleIds，默认分配 roleKey='user' 的角色
   */
  private async resolveRoles(roleIds?: number[]): Promise<Role[]> {
    if (roleIds && roleIds.length > 0) {
      const roles = await this.roleRepository.find({
        where: { roleId: In(roleIds) },
      });
      if (roles.length === 0) {
        throw new NotFoundException('指定的角色不存在');
      }
      return roles;
    }
    // 默认分配普通用户角色
    const defaultRole = await this.roleRepository.findOne({
      where: { roleKey: 'user' },
    });
    return defaultRole ? [defaultRole] : [];
  }

  /**
   * 创建用户（支持角色分配）
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.findByUsername(createUserDto.username);
    if (existing) {
      throw new ConflictException('用户名已存在');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    const { roleIds, ...userData } = createUserDto;
    const roles = await this.resolveRoles(roleIds);

    const user = this.userRepository.create({
      ...userData,
      password: hashedPassword,
      roles,
    });

    const saved = await this.userRepository.save(user);
    const { password: _, ...result } = saved as any;
    return result as User;
  }

  /**
   * 更新用户（支持角色分配，admin 保护）
   */
  async update(userId: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // admin 账户保护：禁止修改状态和角色
    if (user.username === 'admin') {
      if (updateUserDto.status !== undefined && updateUserDto.status !== user.status) {
        throw new ForbiddenException('不能修改管理员账户状态');
      }
      if (updateUserDto.roleIds !== undefined) {
        throw new ForbiddenException('不能修改管理员账户角色');
      }
    }

    if (updateUserDto.password) {
      const salt = await bcrypt.genSalt(10);
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, salt);
    }

    const { roleIds, ...userData } = updateUserDto;
    Object.assign(user, userData);

    // 如果传了 roleIds，替换角色
    if (roleIds !== undefined) {
      user.roles = await this.resolveRoles(roleIds);
    }

    return this.userRepository.save(user);
  }

  /**
   * 删除用户（admin 保护）
   */
  async delete(userId: number): Promise<void> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    if (user.username === 'admin') {
      throw new ForbiddenException('不能删除管理员账户');
    }
    await this.userRepository.remove(user);
  }

  /**
   * 重置密码
   */
  async resetPassword(userId: number, newPassword: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { userId },
    });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await this.userRepository.save(user);
  }

  /**
   * 更新登录信息
   */
  async updateLoginInfo(userId: number, loginIp?: string): Promise<void> {
    await this.userRepository.update(userId, {
      loginIp,
      loginTime: new Date(),
    });
  }
}
