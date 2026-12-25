import { EscrowCalculator } from "@/components/EscrowCalculator";

export const dynamic = "force-dynamic";

export default function CalculatorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Escrow Calculator & Estimator</h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-400">
          Estimate total escrow costs, protocol fees, dispute windows, and total lock-up duration
          before committing funds on-chain.
        </p>
      </div>
      <div className="max-w-xl rounded-lg border border-neutral-800 bg-neutral-900/50 p-6">
        <EscrowCalculator />
      </div>
    </div>
  );
}
