export default function TotalsBar(props: {
  visible: boolean;
  totalMkd: number;
  totalEur: number;
}) {
  if (!props.visible) return null;

  return (
    <div className="h-[62px] shrink-0 w-full flex border-t border-black">
      <div className="w-[70%] border-r border-black flex items-center justify-center px-4">
        <div className="w-[90%]">
          <div className="h-[1px] bg-black scale-y-50" />
          <div className="h-6" />
          <div className="h-[1px] bg-black scale-y-50" />
        </div>
      </div>

      <div className="w-[30%] p-2">
        <table className="w-full h-full">
          <tbody>
            <tr>
              <td className="pr-2">Total:</td>
              <td>
                <input
                  readOnly
                  value={props.totalMkd.toFixed(2)}
                  className="w-full border border-black bg-gray-100 text-center text-[clamp(12px,1.2vw,20px)]"
                />
              </td>
            </tr>
            <tr>
              <td className="pr-2">Euro:</td>
              <td>
                <input
                  readOnly
                  value={props.totalEur.toFixed(2)}
                  className="w-full border border-black bg-gray-100 text-center text-[clamp(12px,1.2vw,20px)]"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}