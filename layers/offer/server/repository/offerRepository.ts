import type { H3Event } from 'h3'
import { serverSupabaseServiceRole } from '#supabase/server'
import type { Database } from '#layers/core/shared/types/database.types'
import { logAndThrow } from '#layers/core/server/utils/logAndThrow'
import { OFFER_SOURCE } from '#layers/offer/domain/offer'
import type { OfferFunnel } from '#layers/offer/domain/offerStats'
import type { OfferLeadRecord } from '#layers/offer/server/services/submitOfferLead'

export function createOfferRepository(event: H3Event) {
  const client = () => serverSupabaseServiceRole<Database>(event)

  return {
    async insertLead(record: OfferLeadRecord) {
      const { error } = await client().from('leads').insert(record)
      if (error) logAndThrow('POST /api/offer/lead', error)
    },

    async insertView() {
      const { error } = await client().from('offer_events').insert({ kind: 'view' })
      if (error) logAndThrow('POST /api/offer/view', error)
    },

    /**
     * The funnel since `since` (ISO; undefined = all time): anonymous views, requests left in the card,
     * and other requests (contact form, calculator) whose text mentions the code. Archived leads count;
     * leads past the 12-month retention are gone and no longer count.
     */
    async funnel(code: string | null, since: string | undefined): Promise<OfferFunnel> {
      const db = client()
      let views = db.from('offer_events').select('id', { count: 'exact', head: true }).eq('kind', 'view')
      let leads = db.from('leads').select('id', { count: 'exact', head: true }).eq('source', OFFER_SOURCE)
      if (since) {
        views = views.gte('created_at', since)
        leads = leads.gte('created_at', since)
      }
      const [viewsResult, leadsResult] = await Promise.all([views, leads])
      if (viewsResult.error) logAndThrow('GET /api/admin/offer/stats (views)', viewsResult.error)
      if (leadsResult.error) logAndThrow('GET /api/admin/offer/stats (leads)', leadsResult.error)

      let codeMentions = 0
      if (code) {
        // The code is letters, digits and dashes only (isValidOfferCode), so it is safe inside the ILIKE pattern.
        let mentions = db
          .from('leads')
          .select('id', { count: 'exact', head: true })
          .ilike('message', `%${code}%`)
          .or(`source.is.null,source.neq.${OFFER_SOURCE}`)
        if (since) mentions = mentions.gte('created_at', since)
        const mentionsResult = await mentions
        if (mentionsResult.error) logAndThrow('GET /api/admin/offer/stats (code)', mentionsResult.error)
        codeMentions = mentionsResult.count ?? 0
      }

      return { views: viewsResult.count ?? 0, leads: leadsResult.count ?? 0, codeMentions }
    },
  }
}
