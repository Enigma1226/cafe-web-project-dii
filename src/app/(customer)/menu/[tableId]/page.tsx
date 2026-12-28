import CustomerOrderApp from "@/views/customer/CustomerOrderApp";

type MenuPageProps = {
  params: Promise<{ tableId: string }>;
};

export default async function MenuPage({ params }: MenuPageProps) {
  const { tableId } = await params;

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <main className="mx-auto min-h-screen max-w-md bg-stone-50 shadow-sm">
        <CustomerOrderApp defaultTableId={tableId} />
      </main>
    </div>
  );
}
