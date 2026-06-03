import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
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
   * 创建用户
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    // 检查用户名是否已存在
    const existing = await this.findByUsername(createUserDto.username);
    if (existing) {
      throw new ConflictException('用户名已存在');
    }

    // 密码加密
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    const saved = await this.userRepository.save(user);
    // 返回时去掉密码
    const { password: _, ...result } = saved as any;
    return result as User;
  }

  /**
   * 更新用户
   */
  async update(userId: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // 如果更新了密码，需要加密
    if (updateUserDto.password) {
      const salt = await bcrypt.genSalt(10);
      updateUserDto.password = await bcrypt.hash(
        updateUserDto.password,
        salt,
      );
    }

    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  /**
   * 删除用户
   */
  async delete(userId: number): Promise<void> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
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
