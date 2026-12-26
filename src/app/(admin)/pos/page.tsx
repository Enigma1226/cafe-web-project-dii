import CashierDashboard from '@/components/admin/CashierDashboard';

export default function CashierPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-zinc-900 text-white px-6 py-4 flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-lg font-bold">Rongawi Cafe</h1>
          <p className="text-xs text-zinc-400">Monitor Pesanan QR Meja & Takeaway</p>
        </div>
      </header>

      <CashierDashboard />
    </div>
  );
}
