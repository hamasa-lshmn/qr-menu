# DESIGN.md

**Concept:** the menu reads like a street-print menu board — ink on warm paper, a hand-painted display face, one hot tomato accent — so a diner trusts it in three seconds and an owner is proud to hand it over.

**Audience:** Egyptian restaurant owners showing it to customers on mid-range Android phones, in a bright, noisy room, one thumb, often on mobile data.

**Tone:** confident, warm, a little loud. Street food, not fine dining.

**The one thing to remember:** prices and the order button are the loudest things on the screen; everything else gets out of the way.

## Colour tokens

| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#f7f0e2` | app surface, warm print paper |
| `--paper-2` | `#efe3cd` | pressed states, secondary surface |
| `--paper-3` | `#fffdf7` | cards, inputs, chips |
| `--ink` | `#14110f` | primary text, top bar, cart bar (16.6:1 on paper) |
| `--ink-2` | `#3a332c` | secondary text |
| `--muted` | `#6b5f52` | descriptions, meta (5.47:1 on paper) |
| `--tomato` | `#b3311d` | accent for text and primary buttons (5.49:1 on paper) |
| `--tomato-bright` | `#d3402a` | decorative shapes only (4.08:1, never text) |
| `--saffron` | `#e2a33c` | the action colour: cart button, offline rule (ink on saffron 8.54:1) |
| `--olive` | `#4f6238` | reserved for success and in-stock signals |
| `--line` / `--line-2` / `--line-3` | `rgba(20,17,15,.14 / .32 / .72)` | hairlines, control borders, rules |

Light theme only, chosen for the room: a dark menu fights glare at a table. Alternate light/dark across other projects, not inside this one.

## Type

- Display: **Lalezar** (Arabic-first, one real weight). Used for the restaurant name, category headers, sheet title, prices in the cart bar, buttons.
- Body: **IBM Plex Sans Arabic** 400/500/600/700. Latin and numerals come from the same family, so mixed Arabic/English keeps one x-height.
- Scale: hero `clamp(34px, 10.5vw, 58px)`, h2 `clamp(22px, 6vw, 28px)`, h3 17px, body 15px, small 13.5px, meta 12px. Line height 1.6 for Arabic body, 1.04 for the hero.
- Numerals are Western in prices and Arabic-Indic only where the copy is spoken ("١٢ الظهر").

## Space, shape, elevation

- Space steps: 4 / 8 / 12 / 16 / 22 / 30.
- Radius: 16px surfaces, 10px controls, 999px pills. The sheet is 22px on top only.
- Elevation: one soft shadow for cards (`--shadow-1`), one deep shadow for floating layers (`--shadow-2`). Glass (blur) only on the sticky top bar, never on cards.

## Motion

- One orchestrated moment: the hero and category rule ink in, then item rows rise with a 30–230ms stagger.
- Curves: `--ease-out cubic-bezier(.22,.8,.2,1)`, `--ease-spring cubic-bezier(.2,1.08,.3,1)`.
- Durations: 160ms press and hover, 280ms sheet and cart bar, 520ms reveals.
- Everything state-bearing: cart bar slides up only when it has items, chips invert when active, stepper replaces the add button in place. All motion is disabled under `prefers-reduced-motion`.

## Components and states

- **Chip**: default, hover (ink border), active (`aria-current="true"`, ink fill), pressed (scale .96).
- **Item row**: available, sold out (`is-off`: dimmed, struck name, "خلصان النهاردة" badge, no add button).
- **Add control**: add button → stepper (44px targets) → back to add button at zero.
- **Cart bar**: hidden when empty, visible with count and total, pressed state on the action.
- **Order sheet**: closed, open, name field error, success toast after send.
- **Owner panel**: locked (PIN), unlocked, saved toast, delete armed ("متأكد؟" for 3s).
- **App states**: offline banner (`navigator.onLine`), empty cart (no sheet), validation error, success toast. Loading is instant: the app is a static single page with no network calls after load.

## RTL rules

- `dir="rtl"` on `<html>`; layout uses logical properties (`margin-inline-start`, `inset-inline`, `padding-inline`).
- Directional icons and chevrons mirror; the cart bar's action sits on the inline-end (left) side.
- Prices and phone numbers keep LTR runs (`dir="ltr"` on the phone field) so bidi never reorders digits and plus signs.
- Numerals stay tabular so prices align in a column.

## Microcopy voice

Egyptian colloquial, second person, short. No marketing language, no exclamation marks.

1. "خلصان النهاردة" — sold-out badge.
2. "كمّل الأوردر" — cart action.
3. "اكتب اسمك الأول عشان المطعم يعرف الأوردر لمين" — name field error.
4. "جهزنا الأوردر — كمّل الإرسال جوه واتساب" — success toast.
5. "مفيش نت دلوقتي — المنيو اللي فتحته شغال عادي" — offline banner.

## Do / Don't

| Do | Don't |
| --- | --- |
| One accent doing the pointing (tomato), one action colour (saffron) | Spread five colours evenly across the screen |
| Let the display face carry the identity | Use Inter/Roboto/system as the identity font |
| Reveal rows once, in order, on entry | Fade every element in from below on a loop |
| Blur only the sticky bar and the sheet | Glassmorphism on every card |
| Design the sold-out, empty, error and offline states | Ship the happy path only |
