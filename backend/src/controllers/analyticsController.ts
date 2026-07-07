import { services } from "../container";
import { asyncHandler } from "../utils/asyncHandler";
import { requireUser } from "../utils/requireUser";

export const summary = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const data = await services.analytics.summary(user.id);
  res.json({ data });
});
