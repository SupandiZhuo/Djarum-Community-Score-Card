export const PREMIUM_EASING = [0.22, 1, 0.36, 1] as const

export const stepTransition = {
  duration: 0.28,
  ease: PREMIUM_EASING,
}

export const gentleEntrance = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: stepTransition,
}

export const errorAnimation = {
  initial: { opacity: 0, y: -4, height: 0 },
  animate: { opacity: 1, y: 0, height: 'auto' },
  exit: { opacity: 0, y: -4, height: 0 },
  transition: { duration: 0.18, ease: PREMIUM_EASING },
}
