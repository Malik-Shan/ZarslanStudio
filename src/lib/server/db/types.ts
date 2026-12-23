import * as schema from './schema.js';
import { createD1Client } from '.';

export type DrizzleClient = ReturnType<typeof createD1Client>;

export type UserSelect = typeof schema.user.$inferSelect;
export type UserInsert = typeof schema.user.$inferInsert;

export type MemberSelect = typeof schema.member.$inferSelect;
export type MemberInsert = typeof schema.member.$inferInsert;

export type OrganizationSelect = typeof schema.organization.$inferSelect;
export type OrganizationInsert = typeof schema.organization.$inferInsert;

export type TaskSelect = typeof schema.tasks.$inferSelect;
export type TaskInsert = typeof schema.tasks.$inferInsert;

export type TaskAssignmentSelect = typeof schema.taskAssignments.$inferSelect;
export type TaskAssignmentInsert = typeof schema.taskAssignments.$inferInsert;
