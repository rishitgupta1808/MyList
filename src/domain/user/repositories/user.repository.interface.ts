import { User } from '../entities/user.entity';

export interface IUserRepository {
  findById(userId: string): Promise<User | null>;
  save(user: User): Promise<void>;
}


