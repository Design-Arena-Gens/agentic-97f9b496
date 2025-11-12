import '../styles/globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Ignition ? Personal Finance Simulator',
  description: 'Model simple financial futures with clarity',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>
          <h1 style={{ margin: '8px 0 16px 0' }}>Ignition ? Prototype</h1>
          {children}
        </main>
      </body>
    </html>
  );
}
