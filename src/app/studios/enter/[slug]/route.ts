import { redirect } from 'next/navigation'
import { getSessionProfile } from '@/lib/auth'
import { commitChannelEnter } from '@/lib/actions/studios-channel'

type Params = Promise<{ slug: string }>

/** GET only — sets active channel cookie (login redirect & direct links). */
export async function GET(_request: Request, { params }: { params: Params }) {
  const { slug } = await params
  const profile = await getSessionProfile()
  if (!profile) redirect('/login')

  const result = await commitChannelEnter(slug)
  if ('error' in result) redirect('/studios')

  redirect(result.redirectTo)
}