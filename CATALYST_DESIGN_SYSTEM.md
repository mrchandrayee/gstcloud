# IAPFSAI Design System: Tailwind CSS v4 + Catalyst UI Kit

This document outlines the unified design system implemented across all IAPFSAI applications (`iapfsaiportfolio`, `iapfsaigst`, `iapfsaidocs`, `iapfsaifinance`, `iapfsaimarketing`, `iapfsaisales`, `iapfsaihr`, and `resumecareerai`).

Derived from the official Tailwind Plus repository (`docs/tailwind-plus-repo`), all components are built using modern Tailwind CSS v4 conventions, headless accessible primitives (`@headlessui/react`), and are optimized for React 19 + Next.js 16 with zero runtime animation overhead (`framer-motion` free).

---

## 1. Directory Structure

In each application, components are organized under:
- `components/catalyst/` (or `src/components/catalyst/`) — Core Application UI Kit (27 accessible components)
- `components/marketing/` (or `src/components/marketing/`) — Marketing & landing page primitives (PlusGrid, BentoCard, Gradient, PricingSection, StatsGrid)

---

## 2. Available Catalyst Components (27 Total)

| Component | Path | Description |
|---|---|---|
| **Alert** | `catalyst/alert.tsx` | Informational, confirmation, and warning modal alerts |
| **AuthLayout** | `catalyst/auth-layout.tsx` | Clean authentication page wrapper (sign-in, register, SSO) |
| **Avatar** | `catalyst/avatar.tsx` | User profile avatars with initials and badge indicators |
| **Badge** | `catalyst/badge.tsx` | Status and category pill tags with multi-color support |
| **Button** | `catalyst/button.tsx` | Accessible solid, outline, plain, and soft button actions |
| **Checkbox** | `catalyst/checkbox.tsx` | Accessible multi-select checkboxes with custom tick SVGs |
| **Combobox** | `catalyst/combobox.tsx` | Searchable select input with auto-filtering dropdowns |
| **DescriptionList** | `catalyst/description-list.tsx` | Key-value data lists for profile, billing, and entity details |
| **Dialog** | `catalyst/dialog.tsx` | Accessible modal dialogs with smooth backdrops |
| **Divider** | `catalyst/divider.tsx` | Horizontal rule with customizable subtle borders |
| **Dropdown** | `catalyst/dropdown.tsx` | Contextual popup action menus |
| **Fieldset** | `catalyst/fieldset.tsx` | Accessible form fieldsets, legends, and field descriptions |
| **Heading** | `catalyst/heading.tsx` | Semantic headings (H1-H6) and subheadings |
| **Input** | `catalyst/input.tsx` | Accessible text, email, number, and search inputs |
| **Link** | `catalyst/link.tsx` | Next.js interactive client navigation wrapper |
| **Listbox** | `catalyst/listbox.tsx` | Accessible custom select menus |
| **Navbar** | `catalyst/navbar.tsx` | Top navigation bar with active item styling |
| **Pagination** | `catalyst/pagination.tsx` | Next/Prev and numerical page navigation |
| **Radio** | `catalyst/radio.tsx` | Accessible single-choice radio group buttons |
| **Select** | `catalyst/select.tsx` | Native styled select dropdown with chevron icon |
| **Sidebar** | `catalyst/sidebar.tsx` | Left-hand navigation drawer with grouped links |
| **SidebarLayout** | `catalyst/sidebar-layout.tsx` | Application shell with collapsible responsive sidebar |
| **StackedLayout** | `catalyst/stacked-layout.tsx` | Application shell with top header navbar |
| **Switch** | `catalyst/switch.tsx` | Toggle switches for settings and feature flags |
| **Table** | `catalyst/table.tsx` | Accessible tabular data presentation with sorting/striping |
| **Text** | `catalyst/text.tsx` | Semantic paragraphs, code snippets, and strong labels |
| **Textarea** | `catalyst/textarea.tsx` | Multi-line auto-expanding textarea |

---

## 3. High-Value Marketing Components

Located in `components/marketing/`:
- **`PlusGrid` (`plus-grid.tsx`)**: Modern Bento Grid layout featuring intersecting `+` grid marks, subtle borders, and isolated layer rows.
- **`BentoCard` (`bento-card.tsx`)**: High-converting bento feature card with top/bottom gradient fades, eyebrow, title, and descriptive typography.
- **`Gradient` (`gradient.tsx`)**: High-performance ambient background gradients (`Gradient`, `GradientBackground`).
- **`StatsGrid` (`stats-card.tsx`)**: Metric counter cards featuring percentage change pill tags (positive, negative, neutral).
- **`PricingSection` (`pricing-section.tsx`)**: High-converting monthly vs. annual pricing tier cards with discount badges and feature checklists.

---

## 4. Usage Examples

### A. Button & Badge
```tsx
import { Button } from '@/components/catalyst/button'
import { Badge } from '@/components/catalyst/badge'

export function ActionBanner() {
  return (
    <div className="flex items-center gap-3">
      <Badge color="emerald">GST Compliant</Badge>
      <Button color="dark/zinc" href="/dashboard">
        Go to Portal
      </Button>
    </div>
  )
}
```

### B. Modal Dialog
```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/catalyst/button'
import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/components/catalyst/dialog'

export function InvoiceModal() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Generate Invoice</Button>
      <Dialog open={isOpen} onClose={setIsOpen}>
        <DialogTitle>Generate GST Invoice</DialogTitle>
        <DialogDescription>
          This will calculate 18% IGST and file your B2B entry into GSTR-1.
        </DialogDescription>
        <DialogBody>
          <p className="text-sm text-gray-500">Invoice details...</p>
        </DialogBody>
        <DialogActions>
          <Button plain onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button color="emerald" onClick={() => setIsOpen(false)}>Confirm</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
```

### C. Data Table
```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/catalyst/table'
import { Badge } from '@/components/catalyst/badge'

export function OrdersTable({ orders }) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeader>Invoice ID</TableHeader>
          <TableHeader>Date</TableHeader>
          <TableHeader>Customer</TableHeader>
          <TableHeader>Amount</TableHeader>
          <TableHeader>Status</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-medium">{order.id}</TableCell>
            <TableCell>{order.date}</TableCell>
            <TableCell>{order.customer}</TableCell>
            <TableCell>₹{order.amount.toLocaleString()}</TableCell>
            <TableCell>
              <Badge color={order.status === 'Paid' ? 'emerald' : 'amber'}>
                {order.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

---

## 5. Performance Guarantee

1. **Zero Framer Motion**: All transitions utilize lightweight native CSS (`transition-all duration-200`) and Tailwind transitions.
2. **Edge Compatibility**: Optimized for Cloudflare Workers & Cloudflare Pages deployment with negligible JS bundle impact.
3. **TypeScript Verified**: 100% type-checked across all monorepo apps.
