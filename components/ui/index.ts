/**
 * UntilFire UI primitives.
 *
 *   import { Button, Card, Field, Input, Badge, Stat, Money, Delta, Progress } from "@/components/ui";
 *
 * Five generic components cover the layout vocabulary. If you're about to
 * hand-roll a button, a card, a labelled input, a status pill or a
 * label-figure-delta block, use these instead — that's the whole point of
 * them existing.
 *
 * Three more cover the money vocabulary, which is what makes this a personal
 * finance kit rather than a generic one: Money prints an amount the same way
 * everywhere (there were 39 hand-rolled formatters before it, disagreeing),
 * Delta says whether a change is good news, and Progress is the freedom-date
 * bar — the one place teal belongs.
 *
 * Rules and rationale: docs/design/design-system.md
 */

export { default as Button } from "./Button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./Button";

export { default as Card } from "./Card";
export type { CardProps, CardElevation } from "./Card";

export { default as Field, Input, Select, inputStyle } from "./Field";
export type { FieldProps, InputProps, SelectProps } from "./Field";

export { default as DateField } from "./DateField";
export type { DateFieldProps } from "./DateField";

export { default as InfoTip } from "./InfoTip";

export { default as Badge } from "./Badge";
export type { BadgeProps, BadgeTone } from "./Badge";

export { default as Slider } from "./Slider";
export type { SliderProps } from "./Slider";

export { default as Stat } from "./Stat";
export type { StatProps, StatTone, StatSize } from "./Stat";

export { default as Money, MoneyDisplay } from "./Money";
export type { MoneyProps, MoneyTone } from "./Money";

export { default as Delta } from "./Delta";
export type { DeltaProps, GoodWhen } from "./Delta";

export { default as Progress } from "./Progress";
export type { ProgressProps } from "./Progress";

export { default as ConfirmDialog } from "./ConfirmDialog";
export type { ConfirmDialogProps } from "./ConfirmDialog";

export { default as Alert } from "./Alert";
export type { AlertProps, AlertTone } from "./Alert";

export { default as SegmentedControl } from "./SegmentedControl";
export type { SegmentedControlProps, SegmentedOption } from "./SegmentedControl";

export { default as Icon, ICON_PATHS } from "./Icon";
export type { IconProps, IconName } from "./Icon";

export { default as Checkbox } from "./Checkbox";
export type { CheckboxProps } from "./Checkbox";

export { default as EmojiIcon, hasLineIcon } from "./EmojiIcon";
