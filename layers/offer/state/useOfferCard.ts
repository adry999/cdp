import { useCookieConsent } from '#layers/consent'
import { OFFER_HIDDEN_ROUTES, OFFER_SCROLL_THRESHOLD, scrollRatio } from '#layers/offer/domain/offer'
import { sendOfferView } from '#layers/offer/data/offerRepository'

// sessionStorage, not a cookie: "once per visit" ends with the browser session and nothing is sent to us.
const SHOWN_KEY = 'offer:shown'

function alreadyShown(): boolean {
  try {
    return sessionStorage.getItem(SHOWN_KEY) === '1'
  } catch {
    return false
  }
}

function rememberShown() {
  try {
    sessionStorage.setItem(SHOWN_KEY, '1')
  } catch {
    // Storage blocked (private mode): the card may come back on the next page, which is acceptable.
  }
}

/**
 * When the -10% card is open: once per browser session, after the visitor has scrolled past 60% of a
 * page, never on the contact or privacy pages and not while the cookie banner is still on screen.
 * The appearance is counted once, anonymously.
 */
export function useOfferCard() {
  const open = useState<boolean>('offer:open', () => false)
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const { showBanner } = useCookieConsent()

  const hiddenHere = computed(() => OFFER_HIDDEN_ROUTES.includes(String(getRouteBaseName(route) ?? '')))

  function show() {
    if (open.value || hiddenHere.value || showBanner.value || alreadyShown()) return
    rememberShown()
    open.value = true
    sendOfferView()
  }

  function close() {
    open.value = false
  }

  onMounted(() => {
    if (alreadyShown()) return
    let frame = 0
    const check = () => {
      frame = 0
      const ratio = scrollRatio(window.scrollY, window.innerHeight, document.documentElement.scrollHeight)
      if (ratio < OFFER_SCROLL_THRESHOLD) return
      show()
      if (open.value) window.removeEventListener('scroll', onScroll)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onBeforeUnmount(() => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    })
  })

  return { open, close, hiddenHere }
}
