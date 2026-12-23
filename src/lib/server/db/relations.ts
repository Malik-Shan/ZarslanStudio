import {defineRelations, defineRelationsPart} from 'drizzle-orm';
import * as schema from './schema.js'

export const authRelations = defineRelationsPart(
  schema,
  (r) => ({
    user: {
      sessions: r.many.session({
        from: r.user.id,
        to: r.session.userId,
      }),
      accounts: r.many.account({
        from: r.user.id,
        to: r.account.userId,
      }),
      teamMembers: r.many.teamMember({
        from: r.user.id,
        to: r.teamMember.userId,
      }),
      members: r.many.member({
        from: r.user.id,
        to: r.member.userId,
      }),
      invitations: r.many.invitation({
        from: r.user.id,
        to: r.invitation.inviterId,
      }),
      tasks: r.many.tasks({
        from: r.user.id,
        to: r.tasks.createdBy
      })

    },
    session: {
      user: r.one.user({
        from: r.session.userId,
        to: r.user.id,
      }),
    },
    account: {
      user: r.one.user({
        from: r.account.userId,
        to: r.user.id,
      }),
    },
    organization: {
      teams: r.many.team({
        from: r.organization.id,
        to: r.team.organizationId,
      }),
      members: r.many.member({
        from: r.organization.id,
        to: r.member.organizationId,
      }),
      invitations: r.many.invitation({
        from: r.organization.id,
        to: r.invitation.organizationId,
      }),
      tasks: r.many.tasks({
        from: r.organization.id,
        to: r.tasks.organizationId
      })
    },
    team: {
      organization: r.one.organization({
        from: r.team.organizationId,
        to: r.organization.id,
      }),
      teamMembers: r.many.teamMember({
        from: r.team.id,
        to: r.teamMember.teamId,
      }),
      taskAssignments: r.many.taskAssignments({
        from: r.team.id,
        to: r.taskAssignments.teamId
      })
    },
    teamMember: {
      team: r.one.team({
        from: r.teamMember.teamId,
        to: r.team.id,
      }),
      user: r.one.user({
        from: r.teamMember.userId,
        to: r.user.id,
      }),
    },
    member: {
      organization: r.one.organization({
        from: r.member.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.member.userId,
        to: r.user.id,
      }),
      taskAssignments: r.many.taskAssignments({
        from: r.member.id,
        to: r.taskAssignments.memberId
      })
    },
    invitation: {
      organization: r.one.organization({
        from: r.invitation.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.invitation.inviterId,
        to: r.user.id,
      }),
    },
  }),
);

export const taskRelations = defineRelationsPart(schema, (r) => ({
  tasks: {
    organization: r.one.organization({
      from: r.tasks.organizationId,
      to: r.organization.id,
      optional: false,
    }),
    user: r.one.user({
      from: r.tasks.createdBy,
      to: r.user.id,
    }),
    taskAssignments: r.many.taskAssignments({
      from: r.tasks.id,
      to: r.taskAssignments.taskId,
    }),
  },

  taskAssignments: {
    task: r.one.tasks({
      from: r.taskAssignments.taskId,
      to: r.tasks.id,
      optional: false,
    }),
    member: r.one.member({
      from: r.taskAssignments.memberId,
      to: r.member.id,
    }),
    team: r.one.team({
      from: r.taskAssignments.teamId,
      to: r.team.id,
    }),
  }
}))

export const relations = {
  ...defineRelations(schema),
  ...authRelations, 
  ...taskRelations
};
