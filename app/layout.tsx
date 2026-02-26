import { Inter } from 'next/font/google';
import './globals.css';
import { startIssueSyncJob } from '../lib/jobs/issueSyncJob';

const inter = Inter({ subsets: ['latin'] });

// Initialize jobs in production
if (process.env.NODE_ENV === 'production') {
  startIssueSyncJob();
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
