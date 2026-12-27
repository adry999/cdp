import { describe, expect, it, vi } from 'vitest'
import { saveOrEmail } from './saveOrEmail'

const notification = { subject: 'Solicitare nouă — Ana Pop', text: 'Salut' }
const saved = () => vi.fn(async () => {})
const dbDown = () => vi.fn(async () => { throw new Error('connect ECONNREFUSED') })
const sent = () => vi.fn(async (_: typeof notification) => 'sent' as const)

describe('saveOrEmail', () => {
  it('saves the submission and emails the team', async () => {
    const save = saved()
    const notify = sent()
    await saveOrEmail(save, notify, notification, 'leads')
    expect(save).toHaveBeenCalled()
    expect(notify).toHaveBeenCalledWith(notification)
  })

  it('keeps a saved submission when the email fails', async () => {
    const notify = vi.fn(async () => { throw new Error('resend down') })
    await expect(saveOrEmail(saved(), notify, notification, 'leads')).resolves.toBeUndefined()
  })

  it('emails a submission the database refused, marked as not saved', async () => {
    const notify = sent()
    await saveOrEmail(dbDown(), notify, notification, 'leads')
    expect(notify).toHaveBeenCalledWith({ ...notification, subject: '[NESALVAT] Solicitare nouă — Ana Pop' })
  })

  it('fails when the submission was neither saved nor emailed', async () => {
    await expect(saveOrEmail(dbDown(), vi.fn(async () => 'skipped' as const), notification, 'leads')).rejects.toThrow('ECONNREFUSED')
    const failing = vi.fn(async () => { throw new Error('resend down') })
    await expect(saveOrEmail(dbDown(), failing, notification, 'leads')).rejects.toThrow('resend down')
  })
})
