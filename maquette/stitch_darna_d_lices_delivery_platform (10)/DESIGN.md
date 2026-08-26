---
name: Darna Délices Admin
colors:
  surface: '#f7f9ff'
  surface-dim: '#c9dcf3'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#edf4ff'
  surface-container: '#e3efff'
  surface-container-high: '#d9eaff'
  surface-container-highest: '#d1e4fb'
  on-surface: '#091d2e'
  on-surface-variant: '#57423d'
  inverse-surface: '#203243'
  inverse-on-surface: '#e8f2ff'
  outline: '#8a716c'
  outline-variant: '#dec0b9'
  surface-tint: '#a33d23'
  primary: '#a33d23'
  on-primary: '#ffffff'
  primary-container: '#e76f51'
  on-primary-container: '#590f00'
  inverse-primary: '#ffb4a2'
  secondary: '#9d4300'
  on-secondary: '#ffffff'
  secondary-container: '#ff843b'
  on-secondary-container: '#662900'
  tertiary: '#006c48'
  on-tertiary: '#ffffff'
  tertiary-container: '#3da477'
  on-tertiary-container: '#00331f'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad2'
  primary-fixed-dim: '#ffb4a2'
  on-primary-fixed: '#3c0700'
  on-primary-fixed-variant: '#83260e'
  secondary-fixed: '#ffdbca'
  secondary-fixed-dim: '#ffb690'
  on-secondary-fixed: '#341100'
  on-secondary-fixed-variant: '#783200'
  tertiary-fixed: '#92f7c3'
  tertiary-fixed-dim: '#75daa8'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005235'
  background: '#f7f9ff'
  on-background: '#091d2e'
  surface-variant: '#d1e4fb'
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 57px
    fontWeight: '700'
    lineHeight: 64px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  title-lg:
    fontFamily: Work Sans
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Work Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.5px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-padding: 24px
  gutter: 16px
  sidebar-width: 280px
  sidebar-collapsed: 80px
---

## Brand & Style
The design system for this administrative portal balances high-utility data management with the warmth of Moroccan hospitality. The aesthetic follows a **Corporate / Modern** approach, specifically adhering to **Material Design 3 (M3)** principles. 

The UI communicates reliability and precision for restaurant operators while using a palette inspired by natural pigments—terracotta, spices, and seafoam. The style focuses on clarity, logical grouping of information, and a professional "Desktop-first" hierarchy that ensures complex workflows remain intuitive and manageable.

## Colors
The palette uses a high-contrast foundation to ensure readability in data-heavy environments. 

- **Primary (Terracotta):** Used for key actions, brand presence, and active states.
- **Neutral (Navy):** Applied to the sidebar and primary text to provide a sophisticated, grounded frame for the content.
- **Surface Strategy:** The background remains pure white (`#FFFFFF`) for maximum clarity, while containers and cards use a light gray (`#F5F5F5`) to create subtle grouping.
- **Functional Colors:** Standardized across Success, Warning, Error, and Info to ensure immediate recognition of system status and data validation.

## Typography
The typography system uses **Hanken Grotesk** for headings to provide a modern, sharp executive feel, while **Work Sans** handles the body and label text for its exceptional legibility in dense tables and forms.

- **Headlines:** Reserved for page titles and section headers. Bold weights emphasize hierarchy.
- **Body:** Standardized at 14px and 16px for comfortable reading of orders, inventory, and analytics.
- **Labels:** Used for table headers, form field captions, and micro-copy. All-caps is permitted for very small labels (label-md) to improve scanning.

## Layout & Spacing
The design system utilizes a **12-column fluid grid** for the main content area, anchored by a fixed-width left sidebar. 

- **Sidebar:** Fixed at 280px. In tablet view, it collapses to an 80px icon-only bar.
- **Margins:** Desktop pages use 24px outer margins; mobile scales down to 16px.
- **The 8px Rule:** All spacing between elements (buttons, inputs, cards) must be a multiple of 8px to maintain visual rhythm.
- **Content Max-Width:** Data tables and dashboard layouts should stretch to fill the screen width but contain inner elements within logical groupings to prevent eye fatigue on ultra-wide monitors.

## Elevation & Depth
In accordance with Material Design 3, this design system uses **Tonal Elevation** combined with soft, ambient shadows.

- **Level 0 (Flat):** The main background.
- **Level 1 (Card):** Used for the primary content blocks. Features a subtle `#000000 0.05` shadow with a 4px blur and no offset.
- **Level 2 (Hover/Active):** Used for buttons and interactive cards. The shadow becomes more pronounced (8px blur) to indicate interactivity.
- **Level 3 (Modals/Popovers):** Highest elevation, using a 16px blur shadow and a semi-transparent backdrop overlay to focus user attention.
- **Glassmorphism:** Reserved strictly for "floating" action bars or sticky table headers to maintain context of the underlying data.

## Shapes
The shape language is "Rounded," reflecting the warm and welcoming nature of the brand.

- **Small Components:** Checkboxes and small tags use 4px (`rounded-sm`).
- **Standard Components:** Buttons, input fields, and standard cards use 12px (`rounded-md`).
- **Large Components:** Main dashboard widgets and modal containers use 16px (`rounded-lg`).
- **Pill Shapes:** Reserved exclusively for status indicators (e.g., "Active," "Pending") and search bars.

## Components
Consistent implementation of components is critical for administrative efficiency.

- **Sidebar Navigation:** Navy background (`#2C3E50`). Inactive items use a mid-gray opacity; active states feature a Terracotta (`#E76F51`) vertical indicator on the left and white text.
- **Buttons:** 
  - *Primary:* Filled Terracotta with white text.
  - *Secondary:* Outlined Terracotta or filled Seafoam for positive actions.
  - *Tertiary:* Ghost buttons for low-priority actions.
- **Data Tables:** Use a "Zebra" stripe pattern or 1px dividers in `#E0E0E0`. Headers are fixed, sticky, and use `label-md` bold typography.
- **Input Fields:** Outlined style with a 12px corner radius. Labels should be floating or positioned consistently above the field.
- **Cards:** White background, 12px radius, and Level 1 elevation. Used to group related data points like "Recent Orders" or "Revenue Analytics."
- **Status Chips:** Small, pill-shaped indicators using secondary or functional colors with 10% opacity backgrounds and 100% opacity text for high legibility.
- **Icons:** Material Outlined style, 24px standard size.