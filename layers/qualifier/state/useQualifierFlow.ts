import type { AppError } from '#layers/core/shared/types/app-error'
import type { AsyncStatus } from '#layers/core/shared/types/async'
import type { StageId } from '#layers/core/shared/types/service-stage'
import { toAppError } from '#layers/core/shared/utils/toAppError'
import { postQualification } from '#layers/qualifier/data/qualificationRepository'
import type { QualifierContactPayload } from '#layers/qualifier/domain/qualification'
import type { QualifierBudgetKey } from '#layers/qualifier/domain/routing'
import { useQualifierDialog } from '#layers/qualifier/state/useQualifierDialog'

export const QUALIFIER_TOTAL_STEPS = 3

function emptyContact(): QualifierContactPayload {
  return { name: '', email: '', handle: '', notes: '', website: '' }
}

// What the visitor typed survives Back, Esc and a click on the backdrop for as long as the page is
// open (UX_LAWS: fields never empty themselves); it is cleared only after a successful send.
export function useQualifierContactDraft() {
  return useState<QualifierContactPayload>('qualifier:contact-draft', emptyContact)
}

export function useQualifierFlow() {
  const { isOpen, initialStage, close } = useQualifierDialog()
  const { locale } = useI18n()
  const route = useRoute()

  const step = ref(1)
  const direction = ref<1 | -1>(1)
  const stage = useState<StageId | ''>('qualifier:stage', () => '')
  const budget = useState<QualifierBudgetKey | ''>('qualifier:budget', () => '')
  const contactDraft = useQualifierContactDraft()
  const status = ref<AsyncStatus>('idle')
  const error = ref<AppError | null>(null)

  function reset() {
    step.value = 1
    direction.value = 1
    // A caller (the homepage growth timeline) may have named a stage to land on; otherwise the
    // earlier choices stay selected.
    if (initialStage.value) stage.value = initialStage.value
    status.value = 'idle'
    error.value = null
  }

  function goNext() {
    direction.value = 1
    step.value = Math.min(step.value + 1, QUALIFIER_TOTAL_STEPS)
  }

  function goBack() {
    direction.value = -1
    step.value = Math.max(step.value - 1, 1)
  }

  async function submit(payload: QualifierContactPayload, turnstileToken?: string) {
    if (!stage.value || !budget.value) return
    status.value = 'pending'
    error.value = null
    try {
      await postQualification({ ...payload, stage: stage.value, budget: budget.value, lang: locale.value, page: route.fullPath }, turnstileToken)
      status.value = 'success'
      stage.value = ''
      budget.value = ''
      contactDraft.value = emptyContact()
    } catch (caught) {
      error.value = toAppError(caught)
      status.value = 'error'
    }
  }

  // Immediate: the modal is mounted lazily, usually when it is already open.
  watch(isOpen, (open) => {
    if (open) reset()
  }, { immediate: true })

  return { step, direction, stage, budget, status, error, goNext, goBack, submit, close }
}
