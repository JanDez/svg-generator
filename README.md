# SVG Flower Generator

An interactive SVG flower generator with animated petals and customizable timing controls.

## Features

- Interactive Camellia flower pattern
- Animated falling petals
- Customizable animation timing
- Background petal animations
- Responsive design

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Radix UI Components
- PNPM Package Manager

## Development

First, install dependencies:

```bash
pnpm install
```

Then, run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build Settings

The project is already configured for Vercel deployment with:
- Build Command: `pnpm build`
- Output Directory: `.next`
- Install Command: `pnpm install`

### Environment Variables

No environment variables are required for basic deployment.

## Project Structure

- `app/` - Next.js app router pages and layouts
- `components/` - React components
  - `CamelliaFlower.tsx` - Main flower component
  - `FloatingPetals.tsx` - Background animations
  - `AnimationControls.tsx` - Timing controls
  - `ui/` - Shared UI components
- `public/` - Static assets
- `styles/` - Global styles

## License

MIT
