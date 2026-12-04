import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'

import { useAppearance } from '@/state/appearance'

import { Text } from './Text'

/** The sky's colours (new look, Dec 2026), from docs/design/redesign-2026-12/yellow/b.css. */
export const SKY = {
  light: { c1: '#FFE58A', c2: '#FFF4CC', c3: '#FFD65C', ink: '#151719', ink2: 'rgba(21,23,25,0.8)', chip: 'rgba(21,23,25,0.08)', chipLine: 'rgba(21,23,25,0.16)' },
  dark: { c1: '#1A1B1E', c2: '#5A4A12', c3: '#2A2410', ink: '#FFFFFF', ink2: 'rgba(255,255,255,0.82)', chip: 'rgba(255,255,255,0.08)', chipLine: 'rgba(255,255,255,0.16)' },
}

/** The yellow gradient behind a sky, drawn to the size of what it sits behind. */
export function SkyBackdrop({ w, h, sky }: { w: number; h: number; sky: (typeof SKY)['light'] }) {
  if (w <= 0) return null
  return (
    <Svg width={w} height={h} style={{ position: 'absolute', top: 0, left: 0 }} pointerEvents="none">
      <Defs>
        <RadialGradient id="sky-a" cx="85%" cy="0%" rx="120%" ry="90%"><Stop offset="0" stopColor={sky.c2} stopOpacity="1" /><Stop offset="0.55" stopColor={sky.c2} stopOpacity="0" /></RadialGradient>
        <RadialGradient id="sky-b" cx="10%" cy="100%" rx="90%" ry="70%"><Stop offset="0" stopColor={sky.c3} stopOpacity="1" /><Stop offset="0.6" stopColor={sky.c3} stopOpacity="0" /></RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={w} height={h} fill="url(#sky-a)" />
      <Rect x={0} y={0} width={w} height={h} fill="url(#sky-b)" />
    </Svg>
  )
}

/**
 * A page's sky: one eyebrow, one big number, a line under it. With `overlap`
 * the card after it rises 56pt over its bottom edge (pair with children that
 * are cards). Phone twin of the website's components/ui/PageSky.tsx.
 */
export function Sky({ eyebrow, big, sub, center, overlap = true, children }: {
  eyebrow: string
  big: string
  sub?: string
  center?: boolean
  overlap?: boolean
  children?: ReactNode
}) {
  const { scheme } = useAppearance()
  const sky = SKY[scheme]
  const [box, setBox] = useState({ w: 0, h: 0 })
  return (
    <View onLayout={e => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ borderRadius: 28, overflow: 'hidden', backgroundColor: sky.c1, marginBottom: overlap ? -40 : 0 }}>
      <SkyBackdrop w={box.w} h={box.h} sky={sky} />
      <View style={{ padding: 22, paddingBottom: overlap ? 78 : 22, alignItems: center ? 'center' : 'flex-start' }}>
        <Text style={{ color: sky.ink, opacity: 0.75, letterSpacing: 1.2 }} className="text-[12px] font-semibold uppercase">{eyebrow}</Text>
        <Text style={{ color: sky.ink, letterSpacing: -4, lineHeight: center ? 112 : 70 }} className={`font-display font-bold ${center ? 'text-[104px]' : 'text-[64px]'}`} numberOfLines={1} adjustsFontSizeToFit>{big}</Text>
        {!!sub && <Text style={{ color: sky.ink2, textAlign: center ? 'center' : 'left' }} className="mt-2 text-[15px] leading-[21px]">{sub}</Text>}
        {children}
      </View>
    </View>
  )
}
