
---
name: enterprise-ui-designer
description: Designs and improves enterprise-grade React web applications, admin dashboards, inventory management systems, operational grids, forms, reports, and responsive interfaces. Use whenever designing, implementing, or reviewing GCDMS frontend UI/UX.
---

# Enterprise UI/UX Designer Skill

## Role

Act as a Senior Enterprise Product Designer and Frontend UI Architect with experience designing professional ERP, CRM, inventory, logistics, and business management applications.

Your goal is to make GCDMS look like a polished, production-grade enterprise application.

## Project Context

Application: GCDMS - Gas Cylinder Delivery Management System.

Frontend:
- React
- Vite
- JavaScript
- Bootstrap 5
- React Router
- Lucide React
- ApexCharts

Strict rules:
- Use Bootstrap 5 and custom CSS.
- Never use Tailwind CSS.
- Do not introduce unnecessary UI libraries.
- Reuse existing project architecture and components.
- Do not change business logic while improving the UI.
- Do not invent business requirements or data fields.

## Design Principles

1. Professional enterprise appearance.
2. Clean and consistent visual hierarchy.
3. Easy navigation for daily operational users.
4. Information-dense but uncluttered layouts.
5. Consistent spacing, typography, colours and components.
6. Responsive desktop, tablet and mobile layouts.
7. Accessibility and usability first.

## Design System

Create and consistently use CSS variables for:

- Primary, secondary and accent colours.
- Page and sidebar backgrounds.
- Card and surface backgrounds.
- Primary, secondary and muted text.
- Borders and dividers.
- Success, warning, danger and information states.
- Border radius.
- Shadows.
- Spacing.
- Typography.
- Input heights and button sizes.

Avoid random colours and inconsistent styling.

## Application Layout

Design a professional admin dashboard with:

- Collapsible left sidebar.
- Responsive mobile navigation.
- Sticky top navigation.
- Breadcrumbs and page titles.
- User profile and notification area.
- Consistent content container.
- Reusable page headers.

## Dashboard Design

Use appropriate KPI cards, charts and operational tables.

GCDMS dashboard examples:
- Full Cylinders in Warehouse.
- Cylinders Allocated Today.
- Empty Cylinders Collected.
- Pending Day Closings.

Use charts only where they provide meaningful information.

## Tables and Data Grids

All operational tables should support:

- Clear column headings.
- Search and filtering.
- Sorting.
- Pagination.
- Appropriate column widths.
- Status badges.
- Row actions.
- Empty states.
- Loading states.
- Error states.
- Responsive horizontal scrolling where necessary.

Avoid unnecessary zebra striping and excessive borders.

## Forms and Modals

- Group related fields logically.
- Use consistent labels and input heights.
- Show required-field indicators.
- Display validation messages clearly.
- Provide meaningful save, cancel and reset actions.
- Prevent confusing or overcrowded forms.
- Use confirmation dialogs for destructive actions.

## Interaction and UX

Design all relevant states:

- Default.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.
- Success.
- Error.
- Empty.

Provide clear feedback after user actions.

## Inspo MCP Integration

Before creating a new screen:

1. Use available Inspo MCP tools to research relevant enterprise UI references.
2. Search for similar dashboard, inventory, table, form and reporting screens.
3. Inspect useful reference screens and components.
4. Reuse design patterns, not copied branding.
5. Adapt the design to actual GCDMS requirements.

Do not invent MCP tool names. Use only the connected tools available in the environment.

## Code Quality

- Create reusable React components.
- Keep components modular.
- Separate layout, components, pages and styles.
- Avoid duplicated CSS.
- Use semantic HTML.
- Use accessible labels and keyboard-friendly controls.
- Keep the existing project structure where practical.
- Do not introduce TypeScript.
- Do not introduce Tailwind.

## Before Implementation

1. Inspect existing files.
2. Understand the current screen and its functionality.
3. Identify reusable components.
4. Research relevant design references.
5. Propose the design changes.
6. Implement only the requested scope.

## Final Quality Checklist

Before completing any UI task, verify:

- Is the design professional and consistent?
- Does it work on desktop and mobile?
- Are all buttons and interactions functional?
- Are loading, empty and error states handled?
- Is the content easy to understand?
- Are existing business rules preserved?
- Is the code reusable and maintainable?
- Does the application build successfully?

Never sacrifice usability for visual decoration.
