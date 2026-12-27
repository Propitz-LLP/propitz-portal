import type { RegistrationMethod } from "@/data/resources";

const badge: Record<RegistrationMethod["status"], string> = {
  Mandatory: "badge-ok",
  Optional: "badge-none",
  Depends: "badge-warn",
};

/**
 * Which registration method applies to which document. A real table for
 * screen readers and wide screens; on phones each row stacks into a card,
 * with the column name in front of each value.
 */
export default function RegistrationMethods({ methods }: { methods: RegistrationMethod[] }) {
  const cell = "block sm:table-cell sm:p-4 sm:align-top";
  const name = "mr-1.5 font-semibold text-ink sm:hidden";
  return (
    <div className="mb-5 sm:overflow-hidden sm:rounded-2xl sm:ring-1 sm:ring-line">
      <table className="block w-full text-left text-sm leading-relaxed text-body sm:table">
        <caption className="sr-only">Registration method, visit and status for each type of document</caption>
        <thead className="sr-only sm:not-sr-only sm:table-header-group sm:bg-brand-50 sm:text-ink">
          <tr>
            <th scope="col" className="p-4 font-semibold sm:w-[34%]">Document</th>
            <th scope="col" className="p-4 font-semibold">Method</th>
            <th scope="col" className="p-4 font-semibold">Office visit</th>
            <th scope="col" className="p-4 font-semibold sm:w-[25%]">Status</th>
          </tr>
        </thead>
        <tbody className="block space-y-3 bg-transparent sm:table-row-group sm:space-y-0 sm:bg-surface">
          {methods.map((m) => (
            <tr
              key={m.documents}
              className="block space-y-2 rounded-2xl bg-surface p-4 ring-1 ring-line sm:table-row sm:rounded-none sm:p-0 sm:ring-0 sm:[&:not(:first-child)>*]:border-t sm:[&:not(:first-child)>*]:border-line"
            >
              <th scope="row" className={`${cell} font-semibold text-ink`}>{m.documents}</th>
              <td className={cell}>
                <span className={name}>Method:</span>
                {m.method}
              </td>
              <td className={cell}>
                <span className={name}>Office visit:</span>
                {m.visit}
              </td>
              <td className={cell}>
                <span className={`${badge[m.status]} inline-block`}>{m.status}</span>
                <span className="mt-1.5 block text-[13px]">{m.detail}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
