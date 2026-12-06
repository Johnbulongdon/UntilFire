import { useEffect, useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg'

import { SKY_H, SKY_STARS, SKY_W, starSky } from '@/engine'

/**
 * The night-sky look of the last two onboarding screens (the same in light and
 * dark): fixed colours on purpose, as the website's sky pages. Logo yellow for
 * stars, Bean's purple and mint.
 */
export const SKY = { gold: '#FFE58A', mint: '#7FF0C4', purple: '#5B4BC4', muted: '#B9B6C8', faint: '#8E8AA3', ink: '#F4F2EA', eyebrow: '#C9C3A0' }

/** The page backdrop: a radial #1B1740 at the top fading to #07080D, with a soft yellow glow at the bottom. */
export function NightSkyBackdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="sky-top" cx="50" cy="0" rx="85" ry="70" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#1B1740" /><Stop offset="1" stopColor="#07080D" />
          </RadialGradient>
          <RadialGradient id="sky-low" cx="50" cy="100" rx="70" ry="30" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={SKY.gold} stopOpacity=".16" /><Stop offset="1" stopColor={SKY.gold} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Path d="M0 0H100V100H0Z" fill="#07080D" />
        <Path d="M0 0H100V100H0Z" fill="url(#sky-top)" />
        <Path d="M0 0H100V100H0Z" fill="url(#sky-low)" />
      </Svg>
    </View>
  )
}

const AnimatedG = Animated.createAnimatedComponent(G)

/** One third of the gold stars, dimming and returning together; the thirds start apart so the sky shimmers. */
function Twinkle({ delay, still, children }: { delay: number; still: boolean; children: React.ReactNode }) {
  const o = useSharedValue(1)
  useEffect(() => {
    if (still) return
    o.value = withDelay(delay, withRepeat(withSequence(withTiming(0.35, { duration: 1300, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.quad) })), -1))
  }, [delay, still, o])
  const props = useAnimatedProps(() => ({ opacity: o.value }))
  return <AnimatedG animatedProps={props}>{children}</AnimatedG>
}

/** 365 tiny stars, the first `days` gold and glowing on a soft purple band. Decorative drawing with one spoken summary. */
export function StarSky({ days, height = 280 }: { days: number; height?: number }) {
  const sky = useMemo(() => starSky(days), [days])
  const still = useReducedMotion()
  const thirds = [0, 1, 2].map(k => sky.gold.filter((_, i) => i % 3 === k))
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${sky.gold.length} gold stars among ${SKY_STARS}`} style={{ width: '100%', height }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${SKY_W} ${SKY_H}`}>
        <Defs>
          <RadialGradient id="gs"><Stop offset="0" stopColor="#FFF6CF" /><Stop offset=".4" stopColor={SKY.gold} /><Stop offset="1" stopColor={SKY.gold} stopOpacity="0" /></RadialGradient>
          <LinearGradient id="band" x1="0" y1="1" x2="1" y2="0"><Stop offset="0" stopColor={SKY.purple} stopOpacity="0" /><Stop offset=".5" stopColor="#7A6BE0" stopOpacity="1" /><Stop offset="1" stopColor={SKY.purple} stopOpacity="0" /></LinearGradient>
        </Defs>
        {/* The galaxy band: wide strokes stacked from faint to denser stand in for a blur. */}
        {[[96, 0.05], [72, 0.06], [48, 0.07], [26, 0.08]].map(([w, o]) => (
          <Path key={w} d="M-20 250 Q170 140 360 40" stroke="url(#band)" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" fill="none" />
        ))}
        {sky.dim.map((s, i) => <Circle key={i} cx={s.x} cy={s.y} r={0.8} fill="#A9A6C8" opacity={0.45} />)}
        {thirds.map((stars, k) => (
          <Twinkle key={k} delay={k * 850} still={still}>
            {stars.map((s, i) => (
              <G key={i}>
                <Circle cx={s.x} cy={s.y} r={5} fill="url(#gs)" />
                <Circle cx={s.x} cy={s.y} r={1.3} fill="#FFF6CF" />
              </G>
            ))}
          </Twinkle>
        ))}
      </Svg>
    </View>
  )
}

/** Bean, drawn small: a purple body in a mint glow. Decorative. */
export function Bean({ width = 44 }: { width?: number }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={width * 0.875} viewBox="0 0 64 56">
        <Path d="M4 32a28 24 0 1 0 56 0a28 24 0 1 0 -56 0Z" fill={SKY.mint} opacity={0.22} />
        <Path d="M12 32a20 18 0 1 0 40 0a20 18 0 1 0 -40 0Z" fill={SKY.purple} />
        <Circle cx={25} cy={30} r={4} fill="#fff" /><Circle cx={39} cy={30} r={4} fill="#fff" />
      </Svg>
    </View>
  )
}

/** The gold glowing pill used for the one action on each sky screen. */
export const goldPill = {
  minHeight: 54, borderRadius: 999, backgroundColor: SKY.gold, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22,
  flexDirection: 'row', gap: 10, shadowColor: SKY.gold, shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8,
} as const
