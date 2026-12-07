# Unspoken

**Say what you can't say openly.**

Unspkn is an anonymous messaging platform that gives people a space to express themselves freely. Create your personal link, share it with others, and receive anonymous messages without revealing their identities.

## Features

- **Anonymous messaging** — Send and receive messages without revealing your identity.
- **Personal profile links** — Create a unique link that people can use to send you secret messages.
- **Secret phrase authentication** — Access your account using your personal six-word recovery phrase.
- **Custom profiles** — Personalize your profile with a username, profile picture, and bio.
- **Private inbox** — View and manage the anonymous messages you receive.
- **Shareable previews** — Generate personalized social sharing previews for individual profile links.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Fireebaseee

## Getting Started

First, clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/unspoken.git
cd unspoken
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

You can start editing the application by modifying files inside the `app` directory. The page automatically updates as you make changes.

## Project Structure

```text
app/
├── auth/              # Authentication pages
├── dashboard/         # User dashboard
├── dashboard-messages/# Private inbox and messages
├── dashboard-settings/# User settings
├── u/[username]/      # Public anonymous messaging profiles
├── get-link/          # Personal link setup
└── layout.tsx         # Root application layout
```

## Deployment

Unspkn can be deployed using the [Vercel Platform](https://vercel.com/).

For more information, see the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying).

## Contributing

Contributions, suggestions, and feedback are welcome.

If you find a bug or have an idea for an improvement, feel free to open an issue or submit a pull request.

---

**Unspkn — Your space. Your rules.**
