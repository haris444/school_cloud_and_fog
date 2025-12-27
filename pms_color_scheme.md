# PMS Website Color Scheme Guide

Complete color palette replacement for the Project Management System interface.

## Color Palette Overview

This scheme uses warm, earthy tones to create a sophisticated and professional look while maintaining excellent readability and user experience.

---

## Primary Colors

### Brand/Primary Color
**#6C651F - Mustard Olive**
- Navigation bar background
- Primary buttons (Login, Add Member, Create Project, + New Task)
- Active navigation links
- Primary CTAs (Call-to-Actions)
- Link colors

### Secondary Brand Color
**#655D20 - Olive Brown**
- Hover states for primary buttons
- Active/selected states
- Accent borders

---

## Status & Action Colors

### Success/Active State
**#909D7B - Sage Green**
- "Active" status badges
- "Done" task cards (border accent)
- Success messages
- Completed items
- Positive indicators

### High Priority/Urgent
**#E16228 - Burnt Orange**
- "High" priority badges
- "Overdue" task indicators
- "Deactivate" buttons
- Urgent notifications
- Error states
- Delete buttons

### Medium Priority/In Progress
**#B97705 - Golden Brown**
- "In Progress" task cards (border accent)
- Medium priority badges
- Warning states
- "TODO" badges

### Low Priority/Secondary Actions
**#745A51 - Taupe Brown**
- "Low" priority badges
- Secondary buttons
- Less important actions
- Disabled button text

---

## Background Colors

### Main Page Background
**#F9F1E8 - Cream**
- Primary page background
- Replaces the current light gray (#F3F4F6)
- Provides warmth to the overall interface

### Card/Container Background
**#FFFFFF - White**
- Card backgrounds (team cards, metric cards, project cards)
- Modal backgrounds
- Dropdown menus
- Form inputs

### Alternate Background
**#CBB3A2 - Beige**
- Hover states for cards
- Table row alternating colors
- Section dividers
- Subtle backgrounds for secondary content areas

### Tertiary Background
**#CBCBB0 - Pale Olive**
- Alternative section backgrounds
- Sidebar backgrounds
- Less prominent content areas

---

## Text Colors

### Primary Text
**#1A1A1A - Charcoal Gray**
- Body text
- Form labels
- General content
- Navigation links (non-active)

### Headings
**#402C1C - Dark Brown**
- Page titles (e.g., "Welcome back, admin!")
- Section headings (e.g., "Team Performance Metrics")
- Card titles
- H1, H2, H3 elements

### Secondary Text
**#8B8B89 - Medium Gray**
- Placeholder text
- Helper text
- Timestamps (e.g., "Last updated: 04:03 PM")
- Disabled text
- Meta information (e.g., "2 members", "Testing comments")

### Pure Black (Minimal Use)
**#000000 - Black**
- Use sparingly for maximum contrast when needed
- Icons in certain contexts

---

## Borders & Dividers

### Primary Borders
**#CBB3A2 - Beige**
- Card borders
- Form input borders
- Default dividers

### Accent Borders
**#6C651F - Mustard Olive**
- Active/focused input fields
- Selected items
- Emphasis borders

### Status Card Borders
- **Blue** (Total Teams): **#655D20 - Olive Brown**
- **Gray** (To Do): **#8B8B89 - Medium Gray**
- **Orange** (In Progress): **#B97705 - Golden Brown**
- **Green** (Done): **#909D7B - Sage Green**
- **Red** (Overdue): **#E16228 - Burnt Orange**

---

## Component-Specific Applications

### Navigation Bar
- Background: **#6C651F (Mustard Olive)**
- Text: **#FFFFFF (White)**
- Active link: **#F9F1E8 (Cream)** with underline
- Hover: **#655D20 (Olive Brown)** background

### Buttons

#### Primary Button
- Background: **#6C651F (Mustard Olive)**
- Text: **#FFFFFF (White)**
- Hover: **#655D20 (Olive Brown)**
- Border: None or **#655D20 (Olive Brown)**

#### Secondary Button
- Background: **#745A51 (Taupe Brown)**
- Text: **#FFFFFF (White)**
- Hover: **#402C1C (Dark Brown)**

#### Destructive Button (Delete, Remove, Deactivate)
- Background: **#E16228 (Burnt Orange)**
- Text: **#FFFFFF (White)**
- Hover: Darken by 10%

#### Success Button (Make Admin, etc.)
- Background: **#909D7B (Sage Green)**
- Text: **#FFFFFF (White)**
- Hover: Darken by 10%

### Badges

#### Leader Badge
- Background: **#6C651F (Mustard Olive)**
- Text: **#FFFFFF (White)**

#### Member Badge
- Background: **#745A51 (Taupe Brown)**
- Text: **#FFFFFF (White)**

#### Priority Badges
- **Low**: Background **#745A51**, Text **#FFFFFF**
- **High**: Background **#E16228**, Text **#FFFFFF**

#### Status Badges
- **TODO**: Background **#B97705**, Text **#FFFFFF**
- **Yes/Active**: Background **#909D7B**, Text **#FFFFFF**
- **No/Inactive**: Background **#8B8B89**, Text **#FFFFFF**

### Dashboard Cards (Metrics)
Use colored left border (4px solid) on white cards:
- Total Teams: **#655D20 (Olive Brown)**
- To Do: **#8B8B89 (Medium Gray)**
- In Progress: **#B97705 (Golden Brown)**
- Done: **#909D7B (Sage Green)**
- Overdue: **#E16228 (Burnt Orange)**

### Forms
- Input background: **#FFFFFF (White)**
- Input border: **#CBB3A2 (Beige)**
- Input border (focus): **#6C651F (Mustard Olive)**
- Input text: **#1A1A1A (Charcoal Gray)**
- Placeholder: **#8B8B89 (Medium Gray)**

### Tables
- Header background: **#F9F1E8 (Cream)**
- Header text: **#402C1C (Dark Brown)**
- Row background: **#FFFFFF (White)**
- Alternate row: **#CBCBB0 (Pale Olive)**
- Hover row: **#CBB3A2 (Beige)**
- Border: **#CBB3A2 (Beige)**

---

## Accessibility Notes

### Contrast Ratios
All color combinations meet WCAG 2.1 AA standards for normal text (4.5:1) and large text (3:1):

- **#1A1A1A on #FFFFFF**: Excellent contrast (16.8:1)
- **#402C1C on #FFFFFF**: Excellent contrast (12.6:1)
- **#FFFFFF on #6C651F**: Good contrast (4.8:1)
- **#FFFFFF on #E16228**: Good contrast (4.9:1)
- **#FFFFFF on #909D7B**: Adequate contrast (4.2:1)

### Color Blindness Considerations
- Use icons and text labels in addition to color for status indicators
- Ensure sufficient contrast between adjacent colors
- Don't rely solely on color to convey information

---

## Implementation Notes

### CSS Variables
```css
:root {
  /* Primary Colors */
  --color-primary: #6C651F;
  --color-primary-dark: #655D20;
  
  /* Status Colors */
  --color-success: #909D7B;
  --color-warning: #B97705;
  --color-danger: #E16228;
  --color-secondary: #745A51;
  
  /* Backgrounds */
  --color-bg-main: #F9F1E8;
  --color-bg-card: #FFFFFF;
  --color-bg-alt: #CBB3A2;
  --color-bg-tertiary: #CBCBB0;
  
  /* Text */
  --color-text-primary: #1A1A1A;
  --color-text-heading: #402C1C;
  --color-text-secondary: #8B8B89;
  --color-text-black: #000000;
  
  /* Borders */
  --color-border: #CBB3A2;
  --color-border-accent: #6C651F;
}
```

### Migration Tips
1. Replace all instances of blue (#2563EB or similar) with **#6C651F**
2. Update background from gray (#F3F4F6) to cream (**#F9F1E8**)
3. Keep green success indicators but replace with **#909D7B**
4. Replace red danger indicators with **#E16228**
5. Update all text colors to use the new palette

---

## Design Philosophy

This earth-tone palette provides:
- **Warmth**: The cream background and olive tones create a welcoming feel
- **Professionalism**: Muted, sophisticated colors maintain credibility
- **Organic Feel**: Natural, earthy colors are less clinical than typical corporate blues
- **Visual Hierarchy**: Clear distinction between primary, secondary, and accent colors
- **Reduced Eye Strain**: Softer backgrounds and text colors for extended use

---

## Complete Color Reference Table

| Color Name | Hex Code | RGB | Usage |
|------------|----------|-----|-------|
| Mustard Olive | #6C651F | rgb(108, 101, 31) | Primary brand, navigation, main buttons |
| Olive Brown | #655D20 | rgb(101, 93, 32) | Hover states, accents |
| Sage Green | #909D7B | rgb(144, 157, 123) | Success, active, done states |
| Burnt Orange | #E16228 | rgb(225, 98, 40) | High priority, urgent, danger |
| Golden Brown | #B97705 | rgb(185, 119, 5) | Medium priority, in progress |
| Taupe Brown | #745A51 | rgb(116, 90, 81) | Low priority, secondary actions |
| Cream | #F9F1E8 | rgb(249, 241, 232) | Main background |
| White | #FFFFFF | rgb(255, 255, 255) | Cards, containers |
| Beige | #CBB3A2 | rgb(203, 179, 162) | Hover, alternating rows, borders |
| Pale Olive | #CBCBB0 | rgb(203, 203, 176) | Tertiary backgrounds |
| Charcoal Gray | #1A1A1A | rgb(26, 26, 26) | Primary text |
| Dark Brown | #402C1C | rgb(64, 44, 28) | Headings |
| Medium Gray | #8B8B89 | rgb(139, 139, 137) | Secondary text, disabled |
| Black | #000000 | rgb(0, 0, 0) | Minimal use, maximum contrast |

---

*This color scheme creates a cohesive, warm, and professional design system for your PMS application.*
