import { useAuthFlow } from '../../context/AuthFlowContext'

export function DashboardHomePage() {
  const { profile } = useAuthFlow()
  const firstName = profile.firstName || 'Aanya'

  return (
    <div className="max-w-[980px] mx-auto px-6 py-5">
      <header>
        <h1 className="text-[19px] leading-6 font-bold tracking-[-0.02em] text-[#17161C]">
          Good afternoon, {firstName}
        </h1>
        <p className="mt-0.5 text-[12px] leading-4 text-[#686475]">
          Here&apos;s what&apos;s happening with your page today.
        </p>
      </header>

      {/* Top 4 skeleton KPI cards matching C51 / C51b */}
      <section className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[96px] rounded-[12px] border border-[#E8E7EC] bg-white p-4 flex flex-col justify-start gap-2.5"
          >
            <div className="w-[46%] h-2.5 rounded-full bg-[#D8D5CF]" />
            <div className="w-[34%] h-5 rounded-[6px] bg-[#E5E4EA]" />
          </div>
        ))}
      </section>

      {/* Two large skeleton panels below matching C51 / C51b */}
      <section className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[0, 1].map((col) => (
          <div
            key={col}
            className="min-h-[340px] rounded-[14px] border border-[#E8E7EC] bg-white p-5 space-y-3"
          >
            <div className="w-[62%] h-3 rounded-full bg-[#D8D5CF]" />
            <div className="pt-2 space-y-3">
              <div className="w-[44%] h-2.5 rounded-full bg-[#E6E5EB]" />
              <div className="w-[64%] h-2.5 rounded-full bg-[#E6E5EB]" />
              <div className="w-[44%] h-2.5 rounded-full bg-[#E6E5EB]" />
              <div className="w-[64%] h-2.5 rounded-full bg-[#E6E5EB]" />
              <div className="w-[44%] h-2.5 rounded-full bg-[#E6E5EB]" />
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
