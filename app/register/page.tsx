import { redirect } from 'next/navigation'

// Old sign-up page: the current one lives at /list-property/register
export default function Page() {
  redirect('/list-property/register')
}
