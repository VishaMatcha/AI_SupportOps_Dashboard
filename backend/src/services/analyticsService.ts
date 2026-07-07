import { AnalyticsRepository } from "../repositories/analyticsRepository";

export class AnalyticsService {
  constructor(private readonly analyticsRepository: AnalyticsRepository) {}

  summary(userId: string) {
    return this.analyticsRepository.getSummary(userId);
  }
}
