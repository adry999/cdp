import { notifyBestEffort } from '#layers/core/server/utils/notifyBestEffort'

/**
 * Saves a form submission, then emails the team. When the database is down the email alone carries the
 * submission (subject marked [NESALVAT]); it throws only when the submission was neither saved nor emailed.
 */
export async function saveOrEmail<T extends { subject: string }>(
  save: () => Promise<void>,
  notify: (notification: T) => Promise<'sent' | 'skipped'>,
  notification: T,
  context: string,
): Promise<void> {
  try {
    await save()
  } catch (error) {
    console.error(`[${context}] save failed, sending the submission by email only`, error instanceof Error ? error.message : error)
    if ((await notify({ ...notification, subject: `[NESALVAT] ${notification.subject}` })) !== 'sent') throw error
    return
  }
  await notifyBestEffort(notify, notification, context)
}
