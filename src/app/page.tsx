import SimulationDashboard from '@/components/SimulationDashboard';

export const metadata = {
  title: 'Mars Autonomy | Civilisation-∞',
  description: 'High-fidelity autonomous Mars colony simulation for space industry professionals.',
};

export default function Home() {
  return (
    <main className="min-h-screen bg-black overflow-hidden">
      <SimulationDashboard />
    </main>
  );
}
