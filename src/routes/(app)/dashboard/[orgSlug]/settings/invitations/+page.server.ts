import type {PageServerLoad} from './$types';
import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';

export const load:PageServerLoad = async ({locals, url, request, parent}) => {
   const {user,session} = locals;
   const {organization, member} = await parent();
   const returnTo = new URLSearchParams({
      returnTo: url.pathname+url.search
   }).toString();
   if(!user || !session) redirect(302, resolve(`/signin?${returnTo}`))
   const permission = await locals.auth.api.hasPermission({
      headers: request.headers,
      body: {
         organizationId: organization.id,
         permissions: {
            invitation: ['create', 'cancel']
         }
      }
   })
   if(!permission.success) redirect(302, resolve('/(app)/dashboard'))

   return {organization,member,session,user}
};
