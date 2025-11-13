import { Metadata } from 'next';
import { WalletConnect } from '@/components/wallet/WalletConnect';
import { NetworkStatus } from '@/components/network/NetworkStatus';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { ContractInterface } from '@/components/contract/ContractInterface';

export const metadata: Metadata = {
  title: 'Tracebase - Consent Manager DApp',
  description: 'Privacy-preserving consent management on Midnight Network.',
};

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="container mx-auto p-4 flex justify-between items-center border-b border-border">
        <h1 className="text-2xl font-bold text-primary">Tracebase</h1>
        <div className="flex items-center space-x-4">
          <NetworkStatus />
          <WalletConnect />
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto p-8 flex-grow">
        <section className="text-center mb-12">
          <h2 className="text-4xl font-extrabold text-primary mb-4">
            Consent Manager DApp
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Manage and verify user consents with blockchain-anchored proof on the Midnight Network.
            Leveraging zero-knowledge proofs for privacy-preserving data usage.
          </p>
        </section>

        <section className="mb-12">
          <ContractInterface />
        </section>

        <section className="text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} Tracebase. All rights reserved.</p>
          <p>Powered by Midnight Network</p>
        </section>
      </main>
    </div>
  );
}
