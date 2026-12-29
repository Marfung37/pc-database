import { fail, redirect } from '@sveltejs/kit';
import { m } from '#lib/paraglide/messages.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { getSafeSession } }) => {
  const { session } = await getSafeSession();

  // if the user is already logged in return them to the account page
  if (session) {
    redirect(303, '/account');
  }
};

export const actions: Actions = {
  default: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const validEmail = /^[\w-.+]+@([\w-]+\.)+[\w-]{2,8}$/.test(email);
    if (!validEmail) {
      return fail(400, {
        success: false,
        email,
        message: m.form_invalid_email()
      });
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return fail(400, {
        success: false,
        email,
        message: m.login_failed()
      });
    }

    return {
      success: true
    };
  }
};
