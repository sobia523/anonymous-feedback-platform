# Anonymous Messaging Platform

A modern, full-stack web application built with Next.js that allows users to send and receive anonymous messages with advanced analytics, AI-powered suggestions, and QR code sharing.

## 🚀 Features

- **Anonymous Messaging**: Send and receive messages without revealing identity
- **User Authentication**: Secure sign-up, sign-in, and email verification
- **Advanced Analytics Dashboard**: Track messages, profile views, and engagement
- **AI Message Suggestions**: Get AI-powered conversation starters (Google Gemini)
- **QR Code Generator**: Share profile links with downloadable QR codes
- **Profile Sharing**: Unique shareable profile links
- **Dark Theme UI**: Modern, professional dark-mode interface
- **Fully Responsive**: Optimized for mobile, tablet, and desktop

## 🛠️ Tech Stack

**Frontend:**
- Next.js 16 (App Router)
- React 19
- TypeScript
- TailwindCSS 4
- Shadcn UI Components
- Recharts (Analytics)

**Backend:**
- Next.js API Routes
- MongoDB + Mongoose
- NextAuth.js (Authentication)

**External Services:**
- Resend (Email delivery)
- Google Gemini AI (Message suggestions)

## 📋 Prerequisites

- Node.js 20+ 
- MongoDB (local or Atlas)
- Resend API account
- Google Gemini API key (optional)

## 🔧 Installation

1. **Clone the repository:**
```bash
git clone <your-repo-url>
cd fullstackapp
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**

Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/fullstackapp

# NextAuth
NEXTAUTH_SECRET=your-super-secret-key-min-32-chars
NEXTAUTH_URL=http://localhost:3000

# Email (Resend)
RESEND_API_KEY=re_your_api_key_here

# AI (Optional - Google Gemini)
GEMINI_API_KEY=your_gemini_api_key_here
```

4. **Run development server:**
```bash
npm run dev
```

5. **Open browser:**
Navigate to `http://localhost:3000`

## 🌐 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker

```bash
docker build -t anonymous-messaging .
docker run -p 3000:3000 --env-file .env anonymous-messaging
```

For detailed deployment instructions, see [`deployment_guide.md`](docs/deployment_guide.md).

## 📁 Project Structure

```
fullstackapp/
├── src/
│   ├── app/              # Next.js app router
│   │   ├── (auth)/       # Authenticated routes
│   │   ├── api/          # API routes
│   │   └── u/[username]/ # Public profiles
│   ├── components/       # React components
│   ├── lib/              # Utilities
│   ├── model/            # MongoDB models
│   ├── schemas/          # Zod validation
│   └── types/            # TypeScript types
├── emails/               # Email templates
├── public/               # Static assets
└── .env                  # Environment variables (gitignored)
```

## 🔐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `NEXTAUTH_SECRET` | ✅ | NextAuth secret (32+ chars) |
| `NEXTAUTH_URL` | ✅ | App URL |
| `RESEND_API_KEY` | ✅ | Resend email API key |
| `GEMINI_API_KEY` | ⚠️ | Google Gemini (optional) |

## 🧪 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## 📖 Documentation

- [Deployment Guide](docs/deployment_guide.md)
- [Final Walkthrough](docs/final_walkthrough.md)

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## 📄 License

This project is licensed under the MIT License.

## 🤝 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Shadcn UI](https://ui.shadcn.com/)
- Charts powered by [Recharts](https://recharts.org/)

---

**Made with ❤️ using Next.js and TypeScript**