import { useEffect, useId } from 'react'
import { View, type ViewStyle } from 'react-native'
import Animated, { cancelAnimation, Easing, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg'

export type BeanMood = 'happy' | 'cheer' | 'think' | 'sleepy'
/** One small extra for a buddy's Bean (see ../lib/buddy-look.ts). */
export type BeanAccessory = 'cap' | 'glasses' | 'scarf'

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse)

/**
 * Bean, UntilFire's mascot (new look, Dec 2026). The phone twin of the website's
 * components/ui/Bean.tsx; geometry from docs/design/redesign-2026-12/yellow/bean.js.
 * One component for every place Bean appears, so the Rive version can replace
 * this file alone. Bean shows only at key moments (greeting, empty states, Free
 * days, celebrations), never on every card. Float, blink and glow run with
 * Reanimated and stop when the phone's reduce-motion setting is on.
 */
export function Bean({ mood = 'happy', size = 100, body = '#5B4BC4', glow = '#7FF0C4', wing = '#C9C0FF', accessory, animate = true, style, label }: {
  mood?: BeanMood
  size?: number
  body?: string
  glow?: string
  wing?: string
  accessory?: BeanAccessory
  animate?: boolean
  style?: ViewStyle
  /** Read aloud; Bean is decorative (hidden from screen readers) without one. */
  label?: string
}) {
  const id = `bean${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const reduced = useReducedMotion()
  const live = animate && !reduced
  const float = useSharedValue(0)
  const blink = useSharedValue(1)
  const halo = useSharedValue(0.12)

  useEffect(() => {
    if (!live) { cancelAnimation(float); cancelAnimation(blink); cancelAnimation(halo); float.value = 0; blink.value = 1; halo.value = 0.12; return }
    float.value = withRepeat(withSequence(withTiming(-4, { duration: 2100, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 2100, easing: Easing.inOut(Easing.sin) })), -1)
    blink.value = withRepeat(withSequence(withDelay(4800, withTiming(0.1, { duration: 90 })), withTiming(1, { duration: 140 })), -1)
    halo.value = withRepeat(withSequence(withTiming(0.3, { duration: 1700, easing: Easing.inOut(Easing.sin) }), withTiming(0.12, { duration: 1700, easing: Easing.inOut(Easing.sin) })), -1)
    return () => { cancelAnimation(float); cancelAnimation(blink); cancelAnimation(halo) }
  }, [live, float, blink, halo])

  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }))
  const haloProps = useAnimatedProps(() => ({ opacity: halo.value }))
  const leftEye = useAnimatedProps(() => ({ ry: (mood === 'cheer' ? 8.5 : 6) * blink.value }))
  const rightEye = useAnimatedProps(() => ({ ry: (mood === 'cheer' ? 8.5 : 8) * blink.value }))

  const stop = mood === 'sleepy' ? 0.62 : mood === 'cheer' ? 0.3 : 0.45
  const transform = mood === 'think' ? 'rotate(-8 50 60)' : mood === 'cheer' ? 'translate(0 -5)' : undefined
  const eyes = mood === 'happy' ? (
    <Path d="M34 54q6-8 12 0M54 54q6-8 12 0" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
  ) : mood === 'sleepy' ? (
    <Path d="M34 54h12M54 54h12" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  ) : mood === 'cheer' ? (
    <>
      <AnimatedEllipse cx={40} cy={52} rx={6.5} ry={8.5} fill="#fff" animatedProps={leftEye} />
      <AnimatedEllipse cx={60} cy={52} rx={6.5} ry={8.5} fill="#fff" animatedProps={rightEye} />
      <Ellipse cx={42} cy={49} rx={2.2} ry={2.2} fill={body} />
      <Ellipse cx={62} cy={49} rx={2.2} ry={2.2} fill={body} />
    </>
  ) : (
    <>
      <AnimatedEllipse cx={40} cy={54} rx={6} ry={6} fill="#fff" animatedProps={leftEye} />
      <AnimatedEllipse cx={60} cy={51} rx={6} ry={8} fill="#fff" animatedProps={rightEye} />
    </>
  )

  return (
    <View accessible={!!label} accessibilityRole={label ? 'image' : undefined} accessibilityLabel={label} importantForAccessibility={label ? 'yes' : 'no-hide-descendants'} style={[{ width: size, height: size }, style]}>
      <Animated.View style={floatStyle}>
        <Svg viewBox="0 0 100 100" width={size} height={size}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset={stop} stopColor={body} />
              <Stop offset="1" stopColor={glow} />
            </LinearGradient>
          </Defs>
          <AnimatedEllipse cx={50} cy={70} rx={36} ry={22} fill={glow} animatedProps={haloProps} />
          {mood === 'cheer' && (
            <G fill={glow}>
              <Path d="M12 24l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
              <Path d="M88 40l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
            </G>
          )}
          {mood === 'sleepy' && <SvgText x={78} y={26} fontWeight="800" fontSize={12} fill={body} opacity={0.45}>z</SvgText>}
          {mood === 'think' && <SvgText x={80} y={28} fontWeight="800" fontSize={16} fill={body} opacity={0.5}>?</SvgText>}
          <G transform={transform}>
            <Path d="M38 26q-14-16-22-6q4 12 22 10z" fill={wing} />
            <Path d="M62 26q14-16 22-6q-4 12-22 10z" fill={wing} />
            <Path d="M18 54a32 32 0 0 1 64 0v12a32 20 0 0 1-64 0z" fill={`url(#${id})`} />
            {eyes}
            {accessory === 'cap' && <G fill="#FFD65C"><Path d="M32 30a18 13 0 0 1 36 0z" /><Rect x={30} y={29} width={40} height={3.5} rx={1.7} /></G>}
            {accessory === 'glasses' && <G fill="none" stroke="#151719" strokeWidth={2}><Circle cx={40} cy={53} r={9} /><Circle cx={60} cy={53} r={9} /><Path d="M49 53h2" /></G>}
            {accessory === 'scarf' && <Path d="M20 64q30 14 60 0v6q-30 14-60 0z" fill="#FFD65C" />}
          </G>
        </Svg>
      </Animated.View>
    </View>
  )
}

