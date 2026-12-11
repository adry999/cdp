import { ref } from 'vue'
import type { AppError } from '#layers/core/shared/types/app-error'
import type { AsyncStatus } from '#layers/core/shared/types/async'
import { toAppError } from '#layers/core/shared/utils/toAppError'
import { postOfferLead, type OfferLeadRequest } from '#layers/offer/data/offerRepository'
import { parseOfferSubmission, type OfferFieldError } from '#layers/offer/domain/offer'

export interface OfferSubmissionDependencies {
  post: (request: OfferLeadRequest, turnstileToken?: string) => Promise<{ code: string }>
}

export function useOfferSubmission(deps: OfferSubmissionDependencies = { post: postOfferLead }) {
  const status = ref<AsyncStatus>('idle')
  const fieldError = ref<OfferFieldError | null>(null)
  const error = ref<AppError | null>(null)
  const code = ref('')

  async function submit(request: OfferLeadRequest, turnstileToken?: string): Promise<boolean> {
    const parsed = parseOfferSubmission(request)
    fieldError.value = parsed.ok ? null : parsed.error
    if (!parsed.ok || status.value === 'pending') return false

    status.value = 'pending'
    error.value = null
    try {
      const answer = await deps.post(request, turnstileToken)
      code.value = answer.code
      status.value = 'success'
      return true
    } catch (caught) {
      error.value = toAppError(caught)
      status.value = 'error'
      return false
    }
  }

  return { status, fieldError, error, code, submit }
}
