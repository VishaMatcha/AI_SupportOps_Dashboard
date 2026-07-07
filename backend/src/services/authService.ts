import { UserRepository } from "../repositories/userRepository";
import { AppError } from "../utils/AppError";
import { signAuthToken } from "../utils/jwt";
import { hashPassword, verifyPassword } from "../utils/password";
import type { LoginInput, RegisterInput } from "../validators/authSchemas";

export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  async register(input: RegisterInput) {
    const existing = await this.userRepository.findByEmail(input.email);

    if (existing) {
      throw new AppError(409, "A user with this email already exists.", "EMAIL_ALREADY_EXISTS");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.userRepository.create({
      email: input.email,
      name: input.name,
      passwordHash
    });

    return this.buildSession(user);
  }

  async login(input: LoginInput) {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password.", "INVALID_CREDENTIALS");
    }

    return this.buildSession(user);
  }

  private buildSession(user: { id: string; email: string; name: string }) {
    const token = signAuthToken({
      sub: user.id,
      email: user.email,
      name: user.name
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    };
  }
}
