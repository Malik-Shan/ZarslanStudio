import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, ownerAc, adminAc, memberAc } from "better-auth/plugins/organization/access";

const statement = {
	...defaultStatements,
	script: ['create', 'update', 'delete'],
	task: ['create','update','delete']
} as const;

export const ac = createAccessControl(statement);

export const owner = ac.newRole({
	...ownerAc.statements,
	script: ['create', 'update', 'delete'],
	task: ['create','update','delete']
})

export const admin = ac.newRole({
	...adminAc.statements,
	script: ['create', 'update', 'delete'],
	task: ['create','update','delete']
})

export const member = ac.newRole({
	...memberAc.statements,
})

export const scripter = ac.newRole({
	script: ['create', 'update', 'delete'],
})

export const taskmanager = ac.newRole({
	task: ['create','update','delete']
})

export const roles = {
	owner,
	admin,
	member,
	scripter,
	taskmanager
} as const;
