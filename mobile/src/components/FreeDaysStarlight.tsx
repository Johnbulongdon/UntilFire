import { memo, useEffect, useMemo, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg'

import { STAR_H, STAR_W, starfield } from '@/engine'

import { Bean } from './Bean'
import { Text } from './Text'

/**
 * Free days, as a night sky (new look, Dec 2026): the phone twin of the website's
 * app/dashboard/FreeDaysStarlight.tsx. A black ceiling, one tiny gold star for
 * each day of a year the money already pays for, grouped in a soft galaxy band,
 * and a faint star for every day still to come. Positions come from the shared
 * seeded sampler (lib/starfield.ts) so they never move. Black in both themes.
 */
const Stars = memo(function Stars({ lit }: { lit: number }) {
  const { dim, bright, glints } = useMemo(() => {
    const all = starfield()
    return { dim: all.slice(lit), bright: all.slice(0, lit), glints: all.slice(0, lit).filter(s => s.v > 0.94) }
  }, [lit])
  return (
    <>
      <G>{dim.map((s, i) => <Circle key={i} cx={s.x} cy={s.y} r={0.35 + s.v * 0.4} fill={s.v > 0.5 ? '#DCE2FF' : '#FFFFFF'} opacity={0.1 + s.v * 0.22} />)}</G>
      <G>{bright.map((s, i) => {
        const r = 0.5 + s.v * 0.6
        return (
          <G key={i}>
            <Circle cx={s.x} cy={s.y} r={r * 3.2} fill="#FFE7A8" opacity={0.06 + s.v * 0.07} />
            <Circle cx={s.x} cy={s.y} r={r} fill={s.v > 0.7 ? '#FFFFFF' : '#FFF1CC'} />
          </G>
        )
      })}</G>
      <G>{glints.map((s, i) => <Path key={i} d={`M${s.x - 5} ${s.y}H${s.x + 5}M${s.x} ${s.y - 5}V${s.y + 5}`} stroke="#FFF6DD" strokeWidth={0.4} opacity={0.7} />)}</G>
    </>
  )
})

export function FreeDaysStarlight({ days, unit, label, gain, onPress }: {
  /** The headline count: whole days, or whole hours while there is not yet a day. */
  days: number
  unit: 'day' | 'days' | 'hour' | 'hours'
  label: string
  /** "+6 this month"; null leaves it out. */
  gain: string | null
  onPress?: () => void
}) {
  const [width, setWidth] = useState(0)
  const reduced = useReducedMotion()
  const twinkle = useSharedValue(1)
  useEffect(() => {
    if (reduced) { twinkle.value = 1; return }
    twinkle.value = withRepeat(withSequence(withTiming(0.55, { duration: 2000, easing: Easing.inOut(Easing.sin) }), withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) })), -1)
  }, [reduced, twinkle])
  const shoot = useAnimatedStyle(() => ({ opacity: twinkle.value }))
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const lit = unit === 'day' || unit === 'days' ? Math.min(365, Math.max(0, days)) : 0
  const h = width > 0 ? (width * STAR_H) / STAR_W : 0
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label} Open your freedom date`} onPress={onPress} disabled={!onPress}
      onLayout={e => setWidth(Math.floor(e.nativeEvent.layout.width))}
      style={{ borderRadius: 28, overflow: 'hidden', backgroundColor: '#0A0A0E', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
      {width > 0 && (
        <Svg width={width} height={h + 150} style={{ position: 'absolute', top: 0, left: 0 }} pointerEvents="none">
          <Defs>
            <RadialGradient id="sl-ceil" cx="50%" cy="-10%" rx="90%" ry="70%"><Stop offset="0" stopColor="#15131C" /><Stop offset="0.55" stopColor="#0A0A0E" /><Stop offset="1" stopColor="#050507" /></RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={h + 150} fill="url(#sl-ceil)" />
        </Svg>
      )}
      <View style={{ paddingHorizontal: 22, paddingTop: 22 }}>
        <Text style={{ color: 'rgba(255,236,190,0.6)', letterSpacing: 3.4 }} className="text-[11px] font-medium uppercase">Free days</Text>
        <View className="mt-2 flex-row items-baseline" style={{ gap: 10 }}>
          <Text style={{ color: '#FFF3D6', fontFamily: 'Inter_400Regular', fontWeight: '200', letterSpacing: -3, lineHeight: 68 }} className="text-[68px]">{days}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.7)', maxWidth: 150, fontFamily: 'Inter_400Regular' }} className="text-[15px] leading-5">{`${unit} of every year ${days === 1 ? 'is' : 'are'} already yours`}</Text>
        </View>
      </View>
      <View style={{ width: '100%', height: h }}>
        {width > 0 && (
          <Svg width={width} height={h} viewBox={`0 0 ${STAR_W} ${STAR_H}`}>
            <Defs>
              <LinearGradient id="sl-shoot" x1="0" x2="1" y1="0" y2="0"><Stop offset="0" stopColor="#fff" stopOpacity="0" /><Stop offset="1" stopColor="#FFF6DD" stopOpacity="0.9" /></LinearGradient>
            </Defs>
            <Stars lit={lit} />
          </Svg>
        )}
        {width > 0 && (
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, shoot]}>
            <Svg width={width} height={h} viewBox={`0 0 ${STAR_W} ${STAR_H}`}>
              <Defs><LinearGradient id="sl-shoot2" x1="0" x2="1" y1="0" y2="0"><Stop offset="0" stopColor="#fff" stopOpacity="0" /><Stop offset="1" stopColor="#FFF6DD" stopOpacity="0.9" /></LinearGradient></Defs>
              <Path d="M232 30 L292 12" stroke="url(#sl-shoot2)" strokeWidth={1} strokeLinecap="round" />
              <Circle cx={292} cy={12} r={1.2} fill="#fff" />
            </Svg>
          </Animated.View>
        )}
        <View style={{ position: 'absolute', right: 16, bottom: 8 }}><Bean mood="sleepy" size={36} /></View>
      </View>
      <View className="flex-row items-center justify-between" style={{ paddingHorizontal: 22, paddingVertical: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' }}>
        <Text style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 0.7 }} className="text-[12px]">Jan 1 — <Text style={{ color: '#FFE9B0' }} className="font-medium">{today}</Text></Text>
        {!!gain && <Text style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 0.7 }} className="text-[12px]">{gain}</Text>}
      </View>
    </Pressable>
  )
}
