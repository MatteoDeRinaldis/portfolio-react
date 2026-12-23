# Matteo De Rinaldis - Portfolio

A responsive React and TypeScript portfolio. The **Neural Interface** is the primary UI: a network of About, Projects, Skills and Contact sections, with a Home overview and a fixed dark theme.

## Tech stack

- React 19, TypeScript, Vite 8 and React Router 7
- styled-components for component styling and centralized dark-theme tokens
- Tailwind CSS as an opt-in utility layer; Preflight is disabled and utilities use the `tw:` prefix
- Motion for interface animation; React Icons for icons
- React Hook Form for the contact form; React PDF for the CV viewer
- Storybook 11, Vitest 5, Testing Library, jsdom, Playwright Chromium and the official axe-core accessibility addon

## Architecture

`src/index.tsx` mounts `src/App.tsx`, which composes the language and theme providers, router, shared layout, CV and Privacy Policy modals. `NeuralNavigation` renders the network and selected panel; `nodes.ts` defines lazy-loaded sections:

- `/` shows `NeuralHome` and portfolio statistics.
- `/about`, `/projects`, `/skills` and `/contact` select their corresponding Neural sections.
- `/privacy-policy` opens the Privacy Policy; the CV opens from the legal footer.

English and Italian content and switching are supported by the shared language provider. The production shell currently fixes English; standalone Neural Navigation exposes EN/IT switching. The dark theme is fixed in production and Storybook.

## Project structure

```text
public/                 Favicon, social image, manifest and Netlify redirects
src/
├─ assets/img/          Active wireframe portrait
├─ components/
│  ├─ experimental/NeuralNavigation/  Network, Home, sections and stories
│  ├─ ContactForm/      Shared form, styles and tests
│  ├─ Footer/           CV PDF viewer
│  └─ react-bits/       Retained LogoLoop and its stories
├─ data/                Portfolio content and technology metadata
├─ i18n/translations/   English and Italian dictionaries
├─ pages/               Privacy Policy and Contact stories
├─ seo/                 Metadata and route SEO tests
├─ styles/              Global styles and dark-theme tokens
├─ constants/           External links
└─ utils/               CV download utility
```

See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for the retained React Bits attribution and license.

## Development and commands

Requires Node.js and npm. Install dependencies with `npm ci`. The scripts below are defined in `package.json`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production bundle in `dist/` |
| `npm run preview` | Preview the production bundle locally |
| `npm test` | Run the unit project in watch mode |
| `npm run test:run` | Run unit tests once, sequentially |
| `npm run test:storybook` | Run Storybook component tests in headless Chromium |
| `npm run storybook` | Start Storybook on port 6006 |
| `npm run build-storybook` | Build static Storybook output in `storybook-static/` |

## Testing

The `unit` Vitest project runs in jsdom with Testing Library matchers from `src/setupTests.ts`; it does not require a browser. The separate `storybook` project uses Playwright Chromium and the Storybook preview setup. Install Chromium before running it:

```bash
npx playwright install chromium
npm run test:storybook
```

On Linux CI images lacking browser system libraries, use `npx playwright install --with-deps chromium`.

### Storybook and accessibility

Run `npm run storybook` to browse component Docs and the **Experimental / Neural Interface Guide**. The official `@storybook/addon-a11y` runs axe-core alongside interaction tests. `.storybook/preview.tsx` enables WCAG 2.0, 2.1 and 2.2 A/AA tags plus best practices; the `region` landmark rule is explicitly enabled.

The baseline uses `parameters.a11y.test = 'todo'`: violations appear as warnings in Storybook, not in standalone CLI output. Open a story’s **Accessibility** panel to inspect **Violations**, **Passes** and **Incomplete**, or enable Accessibility in the testing widget to audit multiple stories. Automated checks do not establish full WCAG compliance; manually verify keyboard and screen-reader behavior and criteria axe does not cover. The locked axe-core 4.14.1 has no bundled rule tagged `wcag22a`.

After reviewing and correcting the baseline, change `test: 'todo'` to `test: 'error'` to make `npm run test:storybook` fail on violations and report them in the CLI.

## Deployment & external services

Netlify hosts the static site and manages its domain. `public/_redirects` routes direct visits and refreshes to `index.html`.

- **Cloudflare Web Analytics** - website analytics.
- **Supabase Storage** - public storage and delivery of the CV/document only; it is not used as a database or application backend.
- **Web3Forms** - contact form submission delivery.
