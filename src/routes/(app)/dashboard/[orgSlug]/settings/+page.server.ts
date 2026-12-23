import { redirect } from '@sveltejs/kit';
import type {PageServerLoad} from './$types';
import { resolve } from '$app/paths';

export const load:PageServerLoad = ({params}) => {
   redirect(302, resolve('/(app)/dashboard/[orgSlug]/settings/organization',{
      orgSlug: params.orgSlug
   }))
};
